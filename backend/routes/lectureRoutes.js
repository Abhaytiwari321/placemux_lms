const express = require('express');
const router = express.Router();
const Lecture = require('../models/Lecture');

// Get all lectures
router.get('/', async (req, res) => {
  try {
    const lectures = await Lecture.find().sort({ createdAt: -1 });
    res.json(lectures);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get lecture by ID
router.get('/:id', async (req, res) => {
  try {
    const lecture = await Lecture.findById(req.params.id);
    if (!lecture) return res.status(404).json({ message: 'Lecture not found' });
    res.json(lecture);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create new lecture
router.post('/', async (req, res) => {
  try {
    const lecture = new Lecture(req.body);
    const newLecture = await lecture.save();
    res.status(201).json(newLecture);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Update lecture
router.put('/:id', async (req, res) => {
  try {
    const lecture = await Lecture.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: new Date() },
      { new: true }
    );
    if (!lecture) return res.status(404).json({ message: 'Lecture not found' });
    res.json(lecture);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Delete lecture
router.delete('/:id', async (req, res) => {
  try {
    const lecture = await Lecture.findByIdAndDelete(req.params.id);
    if (!lecture) return res.status(404).json({ message: 'Lecture not found' });
    res.json({ message: 'Lecture deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
