const express = require('express');
const router = express.Router();
const Assignment = require('../models/Assignment');

// Get all assignments
router.get('/', async (req, res) => {
  try {
    const assignments = await Assignment.find().sort({ createdAt: -1 });
    res.json(assignments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create new assignment
router.post('/', async (req, res) => {
  const assignment = new Assignment({
    title: req.body.title,
    description: req.body.description,
    batch: req.body.batch,
    startDate: req.body.startDate,
    endDate: req.body.endDate,
    githubLink: req.body.githubLink,
    liveLink: req.body.liveLink,
    otherLink: req.body.otherLink,
    requireGithub: req.body.requireGithub,
    videoUrl: req.body.videoUrl,
  });

  try {
    const newAssignment = await assignment.save();
    res.status(201).json(newAssignment);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Delete an assignment
router.delete('/:id', async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) return res.status(404).json({ message: 'Assignment not found' });
    
    await assignment.deleteOne();
    res.json({ message: 'Assignment deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
