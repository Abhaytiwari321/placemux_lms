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

// Create new submission (Student)
router.post('/', async (req, res) => {
  try {
    const submission = new Submission(req.body);
    const newSubmission = await submission.save();
    res.status(201).json(newSubmission);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
