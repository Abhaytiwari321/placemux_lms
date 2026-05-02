const mongoose = require('mongoose');

const lectureSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  batch: { type: String, required: true },
  videoUrl: { type: String, required: true },
  instructorId: { type: String, default: 'mock-instructor' },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Lecture', lectureSchema);
