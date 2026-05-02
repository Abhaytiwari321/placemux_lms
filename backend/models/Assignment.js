const mongoose = require('mongoose');

const assignmentSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  batch: { type: String, required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  githubLink: { type: String, default: '' },
  liveLink: { type: String, default: '' },
  otherLink: { type: String, default: '' },
  requireGithub: { type: Boolean, default: false },
  videoUrl: { type: String, default: '' },
  instructorId: { type: String, default: 'mock-instructor' }, // Using mock id for now
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Assignment', assignmentSchema);
