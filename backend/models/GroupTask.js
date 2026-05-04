const mongoose = require('mongoose');

const groupTaskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  groupName: { type: String },
  description: { type: String, required: true },
  batch: { type: String, required: true },
  assignedStudents: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  instructorId: { type: String, required: true },
  resources: [{
    name: String,
    url: String,
    type: String
  }],
  attachmentUrls: [{
    name: String,
    url: String
  }],
  submissionFields: [{
    name: String,
    label: String,
    type: { type: String, enum: ['link', 'file', 'text'] },
    required: { type: Boolean, default: false },
    placeholder: String
  }],
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('GroupTask', groupTaskSchema);
