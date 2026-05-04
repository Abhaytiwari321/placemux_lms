const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema({
  name: { type: String, required: true },
  url: { type: String, required: true },
  type: { type: String }
}, { _id: false });

const lectureSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true }, // Rich text
  batches: [{ type: String }], // Array of batches
  publishToAll: { type: Boolean, default: false },
  course: { type: String, default: "" }, // Added course field
  type: { type: String, enum: ['video', 'link', 'meeting']},
  videoUrl: { type: String }, // For links/meetings or S3 key for files
  videoFileType: { type: String }, // e.g., 'upload' or 'url'
  openDate: { type: Date, default: Date.now },
  resources: [resourceSchema],
  instructorId: { type: String, default: 'mock-instructor' },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Lecture', lectureSchema);
