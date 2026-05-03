const express = require('express');
const router = express.Router();
const Submission = require('../models/Submission');

// Get all submissions (Instructor)
router.get('/', async (req, res) => {
  try {
    const submissions = await Submission.find().populate('studentId assignmentId').sort({ createdAt: -1 });
    res.json(submissions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all submissions for a specific assignment (Instructor)
router.get('/assignment/:assignmentId', async (req, res) => {
  try {
    const submissions = await Submission.find({ assignmentId: req.params.assignmentId })
      .sort({ createdAt: -1 });
    res.json(submissions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all submissions for a student
router.get('/student/:studentId', async (req, res) => {
  try {
    const submissions = await Submission.find({ studentId: req.params.studentId });
    res.json(submissions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Check if a student has submitted a specific assignment
router.get('/student/:assignmentId/:studentId', async (req, res) => {
  try {
    const submission = await Submission.findOne({ 
      assignmentId: req.params.assignmentId,
      studentId: req.params.studentId
    });
    res.json(submission);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create new submission (Student)
router.post('/', async (req, res) => {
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
});

// Update submission grade (Instructor)
router.put('/:id/grade', async (req, res) => {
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
});

module.exports = router;
