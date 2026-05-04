const mongoose = require('mongoose');

const groupTaskSubmissionSchema = new mongoose.Schema({
  taskId: { type: mongoose.Schema.Types.ObjectId, ref: 'GroupTask', required: true },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  files: [{
    name: String,
    url: String
  }],
  answers: { type: Map, of: String, default: {} },
  attachmentUrl: { type: String },
  content: { type: String },
  submittedAt: { type: Date, default: Date.now },
  grade: { type: String },
  feedback: { type: String },
  status: { type: String, default: 'pending' } // pending, submitted, graded
});

module.exports = mongoose.model('GroupTaskSubmission', groupTaskSubmissionSchema);
