const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true }, // Plain text for now to match mock data seamlessly
  role: { type: String, enum: ['admin', 'instructor', 'student'], required: true },
  isActive: { type: Boolean, default: true },
  code: { type: String }, // For Instructor/Student ID codes
  batch: { type: String }, // For Students
  dateOfBirth: { type: Date },
  phone: { type: String },
  address: { type: String },
  permissions: {
    publishAssignments: { type: Boolean, default: false },
    publishLectures: { type: Boolean, default: false },
    publishResources: { type: Boolean, default: false },
    viewStudents: { type: Boolean, default: false },
  },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('User', userSchema);
