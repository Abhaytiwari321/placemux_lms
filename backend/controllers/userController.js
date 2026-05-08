const User = require('../models/User');
const Sequence = require('../models/Sequence');
const jwt = require('jsonwebtoken');
const { sendSuccess } = require('../utils/successHandler');
const { sendError } = require('../utils/errorHandler');
const { SUCCESS, CLIENT_ERROR } = require('../utils/responseCode');
const sendEmail = require('../utils/mail');
const crypto = require('crypto');

// Helper to get next code
async function getNextCode(prefix) {
  const sequence = await Sequence.findOneAndUpdate(
    { id: prefix },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  return `${prefix}_${sequence.seq.toString().padStart(3, '0')}`;
}

const createUser = async (req, res) => {
  try {
    // RBAC Check: Only admins can create users
    if (req.user.role !== 'admin') {
      return sendError(res, CLIENT_ERROR.FORBIDDEN.status, 'Access denied: Only admins can create users', 'FORBIDDEN');
    }

    const { name, email, password, role, batch, course, permissions, dateOfBirth, phone, address } = req.body;
    
    // Check if email exists
    const existing = await User.findOne({ email });
    if (existing) {
      return sendError(res, CLIENT_ERROR.BAD_REQUEST.status, 'Email already registered', 'EMAIL_EXISTS', 'A user with this email already exists.');
    }

    let code = '';
    if (role === 'student') {
      if (!batch) {
        return sendError(res, CLIENT_ERROR.BAD_REQUEST.status, 'Batch is required for students', 'MISSING_BATCH');
      }
      code = await getNextCode(batch);
    } else if (role === 'instructor') {
      code = await getNextCode('INS');
    }

    const userData = {
      name, email, password, role, batch, course, code,
      dateOfBirth, phone, address,
      isActive: true
    };

    // Only include permissions if not a student
    if (role !== 'student') {
      userData.permissions = permissions;
    }

    const user = new User(userData);

    await user.save();

    // Send Reset Password Email for new user
    const resetToken = crypto.randomBytes(20).toString('hex');
    user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    user.resetPasswordExpires = Date.now() + 24 * 60 * 60 * 1000; // 24 hours
    await user.save();

    const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;
    const message = `Welcome to Placemux LMS! An account has been created for you. Please reset your password by clicking the link below:\n\n${resetUrl}`;

    try {
      await sendEmail({
        email: user.email,
        subject: 'Welcome to Placemux - Account Activation',
        message,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e5e7eb; borderRadius: 12px;">
            <h2 style="color: #2563eb;">Welcome to Placemux!</h2>
            <p>Hello ${user.name},</p>
            <p>An account has been created for you on the Placemux LMS platform as a <strong>${user.role}</strong>.</p>
            <p>Please set your password to activate your account by clicking the button below:</p>
            <a href="${resetUrl}" style="display: inline-block; padding: 12px 24px; background-color: #2563eb; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold; margin: 20px 0;">Set Password</a>
            <p>This link will expire in 24 hours.</p>
            <p style="color: #6b7280; font-size: 14px;">If you did not expect this, please ignore this email.</p>
          </div>
        `
      });
    } catch (err) {
      console.error("Email sending failed:", err);
      // Don't fail user creation if email fails
    }

    return sendSuccess(res, SUCCESS.CREATED.status, 'User created successfully and invitation sent', user);
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

const updateUser = async (req, res) => {
  try {
    // RBAC Check: Only admins can update other users. 
    // (Self-update could be added later if needed, but current UI is Admin only)
    if (req.user.role !== 'admin') {
      return sendError(res, CLIENT_ERROR.FORBIDDEN.status, 'Access denied: Only admins can update user profiles', 'FORBIDDEN');
    }

    const { name, password, permissions, isActive, dateOfBirth, phone, address, course, batch } = req.body;
    
    const user = await User.findById(req.params.id);
    if (!user) {
      return sendError(res, CLIENT_ERROR.NOT_FOUND.status, 'User not found', 'USER_NOT_FOUND');
    }

    if (name) user.name = name;
    if (password) user.password = password;
    
    // Only update permissions if not a student
    if (permissions && user.role !== 'student') {
      user.permissions = permissions;
    }
    if (isActive !== undefined) user.isActive = isActive;
    if (dateOfBirth) user.dateOfBirth = dateOfBirth;
    if (phone) user.phone = phone;
    if (address) user.address = address;
    if (course) user.course = course;
    if (batch) user.batch = batch;

    await user.save();
    return sendSuccess(res, SUCCESS.OK.status, 'User updated successfully', user);
  } catch (err) {
    return sendError(res, 400, err.message);
  }
};

const getUserById = async (req, res) => {
  try {
    // RBAC Check: Only admins, instructors, or the user themselves can view a profile
    if (req.user.role !== 'admin' && req.user.role !== 'instructor' && req.user.id !== req.params.id) {
      return sendError(res, CLIENT_ERROR.FORBIDDEN.status, 'Access denied', 'FORBIDDEN');
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return sendError(res, CLIENT_ERROR.NOT_FOUND.status, 'User not found', 'USER_NOT_FOUND');
    }
    return sendSuccess(res, SUCCESS.OK.status, 'User fetched successfully', user);
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

const getAllUsers = async (req, res) => {
  try {
    // RBAC Check: Only admins or instructors with viewStudents permission can list all users
    if (req.user.role !== 'admin' && (req.user.role !== 'instructor' || !req.user.permissions?.viewStudents)) {
      return sendError(res, CLIENT_ERROR.FORBIDDEN.status, 'Access denied: You do not have permission to view users', 'FORBIDDEN');
    }

    const { role, fields } = req.query;
    const query = role ? { role } : {};
    
    let dbQuery = User.find(query);
    if (fields) {
      dbQuery = dbQuery.select(fields.split(',').join(' '));
    }
    
    const users = await dbQuery;
    return sendSuccess(res, SUCCESS.OK.status, 'Users fetched successfully', users, users.length);
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    
    if (!user) {
      return sendError(res, CLIENT_ERROR.UNAUTHORIZED.status, 'Invalid credentials', 'INVALID_CREDENTIALS');
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return sendError(res, CLIENT_ERROR.UNAUTHORIZED.status, 'Invalid credentials', 'INVALID_CREDENTIALS');
    }

    if (!user.isActive) {
      return sendError(res, CLIENT_ERROR.FORBIDDEN.status, 'Account is deactivated', 'ACCOUNT_DEACTIVATED');
    }

    // Create Token
    const payload = {
      id: user._id,
      role: user.role,
      name: user.name,
      email: user.email,
      batch: user.batch,
      course: user.course
    };

    const token = jwt.sign(
      payload,
      process.env.JWT_SECRET || 'your_jwt_secret',
      { expiresIn: '24h' }
    );

    // Don't send password back
    const userObj = user.toObject();
    delete userObj.password;

    return sendSuccess(res, SUCCESS.OK.status, 'Login successful', {
      token,
      user: userObj
    });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

const toggleUserStatus = async (req, res) => {
  try {
    // RBAC Check: Only admins can toggle user status
    if (req.user.role !== 'admin') {
      return sendError(res, CLIENT_ERROR.FORBIDDEN.status, 'Access denied: Only admins can toggle user status', 'FORBIDDEN');
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return sendError(res, CLIENT_ERROR.NOT_FOUND.status, 'User not found', 'USER_NOT_FOUND');
    }
    
    user.isActive = !user.isActive;
    await user.save();
    return sendSuccess(res, SUCCESS.OK.status, `User ${user.isActive ? 'activated' : 'deactivated'} successfully`, user);
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

const deleteUser = async (req, res) => {
  try {
    // RBAC Check: Only admins can delete users
    if (req.user.role !== 'admin') {
      return sendError(res, CLIENT_ERROR.FORBIDDEN.status, 'Access denied: Only admins can delete users', 'FORBIDDEN');
    }

    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return sendError(res, CLIENT_ERROR.NOT_FOUND.status, 'User not found', 'USER_NOT_FOUND');
    }
    return sendSuccess(res, SUCCESS.OK.status, 'User deleted successfully');
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      return sendError(res, CLIENT_ERROR.NOT_FOUND.status, 'User not found', 'USER_NOT_FOUND');
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(20).toString('hex');
    user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    user.resetPasswordExpires = Date.now() + 30 * 60 * 1000; // 30 minutes

    await user.save();

    const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;
    const message = `You are receiving this email because you (or someone else) have requested the reset of a password. Please click on the following link to complete the process:\n\n${resetUrl}`;

    try {
      await sendEmail({
        email: user.email,
        subject: 'Placemux LMS - Password Reset',
        message,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e5e7eb; borderRadius: 12px;">
            <h2 style="color: #2563eb;">Password Reset Request</h2>
            <p>Hello ${user.name},</p>
            <p>We received a request to reset your password for your Placemux LMS account.</p>
            <p>Click the button below to set a new password:</p>
            <a href="${resetUrl}" style="display: inline-block; padding: 12px 24px; background-color: #2563eb; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold; margin: 20px 0;">Reset Password</a>
            <p>This link will expire in 30 minutes.</p>
            <p style="color: #6b7280; font-size: 14px;">If you did not request this, please ignore this email and your password will remain unchanged.</p>
          </div>
        `
      });
      return sendSuccess(res, SUCCESS.OK.status, 'Reset link sent to email');
    } catch (err) {
      user.resetPasswordToken = undefined;
      user.resetPasswordExpires = undefined;
      await user.save();
      return sendError(res, 500, 'Email could not be sent');
    }
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

const resetPassword = async (req, res) => {
  try {
    const resetPasswordToken = crypto.createHash('sha256').update(req.params.resetToken).digest('hex');

    const user = await User.findOne({
      resetPasswordToken,
      resetPasswordExpires: { $gt: Date.now() }
    });

    if (!user) {
      return sendError(res, CLIENT_ERROR.BAD_REQUEST.status, 'This link is invalid or expired.', 'INVALID_TOKEN');
    }

    // Set new password
    user.password = req.body.password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;

    await user.save();

    return sendSuccess(res, SUCCESS.OK.status, 'Password reset successful');
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

const getStudentsByBatch = async (req, res) => {
  try {
    // RBAC Check: Only admins or instructors with viewStudents permission can view batch students
    if (req.user.role !== 'admin' && (req.user.role !== 'instructor' || !req.user.permissions?.viewStudents)) {
      return sendError(res, CLIENT_ERROR.FORBIDDEN.status, 'Access denied: You do not have permission to view student data', 'FORBIDDEN');
    }

    const { batch } = req.params;
    const { fields } = req.query;
    
    let dbQuery = User.find({ batch, role: 'student', isActive: true });
    if (fields) {
      dbQuery = dbQuery.select(fields.split(',').join(' '));
    }
    
    const students = await dbQuery;
    return sendSuccess(res, SUCCESS.OK.status, 'Students fetched successfully', students, students.length);
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

module.exports = {
  createUser,
  updateUser,
  getUserById,
  getAllUsers,
  loginUser,
  toggleUserStatus,
  deleteUser,
  getStudentsByBatch,
  forgotPassword,
  resetPassword
};
