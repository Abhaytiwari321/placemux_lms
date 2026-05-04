const User = require('../models/User');
const Sequence = require('../models/Sequence');
const jwt = require('jsonwebtoken');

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
    const { name, email, password, role, batch, course, permissions, dateOfBirth, phone, address } = req.body;
    
    // Check if email exists
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: 'Email already registered' });

    let code = '';
    if (role === 'student') {
      if (!batch) return res.status(400).json({ message: 'Batch is required for students' });
      code = await getNextCode(batch);
    } else if (role === 'instructor') {
      code = await getNextCode('INS');
    }

    const user = new User({
      name, email, password, role, batch, course, code, permissions,
      dateOfBirth, phone, address,
      isActive: true
    });

    await user.save();
    res.status(201).json(user);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const updateUser = async (req, res) => {
  try {
    const { name, password, permissions, isActive, dateOfBirth, phone, address, course, batch } = req.body;
    
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (name) user.name = name;
    if (password) user.password = password;
    if (permissions) user.permissions = permissions;
    if (isActive !== undefined) user.isActive = isActive;
    if (dateOfBirth) user.dateOfBirth = dateOfBirth;
    if (phone) user.phone = phone;
    if (address) user.address = address;
    if (course) user.course = course;
    if (batch) user.batch = batch;

    await user.save();
    res.json(user);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getAllUsers = async (req, res) => {
  try {
    const { role } = req.query;
    const query = role ? { role } : {};
    const users = await User.find(query);
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    if (!user.isActive) {
      return res.status(403).json({ message: 'Account is deactivated' });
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

    res.json({
      token,
      user: userObj
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    
    user.isActive = !user.isActive;
    await user.save();
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getStudentsByBatch = async (req, res) => {
  try {
    const { batch } = req.params;
    const students = await User.find({ batch, role: 'student', isActive: true });
    res.json(students);
  } catch (err) {
    res.status(500).json({ message: err.message });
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
  getStudentsByBatch
};
