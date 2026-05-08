const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'instructor', 'student'], required: true },
  isActive: { type: Boolean, default: true },
  code: { type: String }, // For Instructor/Student ID codes
  batch: { type: String }, // For Students
  course: { type: String }, // For Students (e.g. AIML, DA, MERN, ANIOS)
  dateOfBirth: { type: Date },
  phone: { type: String },
  address: { type: String },
  permissions: {
    publishAssignments: { type: Boolean, default: false },
    publishLectures: { type: Boolean, default: false },
    publishResources: { type: Boolean, default: false },
    publishGroupTask: { type: Boolean, default: false },
    viewStudents: { type: Boolean, default: false },
  },
  resetPasswordToken: { type: String },
  resetPasswordExpires: { type: Date },
  createdAt: { type: Date, default: Date.now },
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});

// Method to compare password for login
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
