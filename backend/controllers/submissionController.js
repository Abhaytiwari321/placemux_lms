const Submission = require('../models/Submission');

const getAllSubmissions = async (req, res) => {
  try {
    const submissions = await Submission.find().populate('studentId assignmentId').sort({ createdAt: -1 });
    res.json(submissions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getSubmissionsByAssignmentId = async (req, res) => {
  try {
    const submissions = await Submission.find({ assignmentId: req.params.assignmentId })
      .sort({ createdAt: -1 });
    res.json(submissions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getSubmissionsByStudentId = async (req, res) => {
  try {
    const submissions = await Submission.find({ studentId: req.params.studentId });
    res.json(submissions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const checkStudentSubmission = async (req, res) => {
  try {
    const submission = await Submission.findOne({ 
      assignmentId: req.params.assignmentId,
      studentId: req.params.studentId
    });
    res.json(submission);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const createSubmission = async (req, res) => {
  try {
    const { assignmentId, studentId, studentName, studentEmail, answers, attachmentUrl } = req.body;
    
    // Check if already submitted
    const existing = await Submission.findOne({ assignmentId, studentId });
    if (existing) {
      return res.status(400).json({ message: 'You have already submitted this assignment.' });
    }

    const submission = new Submission({
      assignmentId,
      studentId,
      studentName,
      studentEmail,
      answers,
      attachmentUrl
    });
    const newSubmission = await submission.save();
    res.status(201).json(newSubmission);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const updateSubmissionGrade = async (req, res) => {
  try {
    const { grade, feedback } = req.body;
    const submission = await Submission.findByIdAndUpdate(
      req.params.id,
      { grade, feedback },
      { new: true }
    );
    if (!submission) {
      return res.status(404).json({ message: 'Submission not found' });
    }
    res.json(submission);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

module.exports = {
  getAllSubmissions,
  getSubmissionsByAssignmentId,
  getSubmissionsByStudentId,
  checkStudentSubmission,
  createSubmission,
  updateSubmissionGrade
};
