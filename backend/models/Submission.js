const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema({
  assignmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Assignment', required: true },
  studentId: { type: String, required: true },
  studentName: { type: String, default: 'Unknown Student' },
  studentEmail: { type: String, default: 'N/A' },
  answers: { type: Map, of: String, default: {} }, // Dynamic link answers
  attachmentUrl: { type: String, default: '' }, // Single file upload if required
  grade: { type: String, default: null },
  feedback: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Submission', submissionSchema);
