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

module.exports = router;
