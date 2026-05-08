const express = require('express');
const router = express.Router();
const lectureController = require('../controllers/lectureController');
const auth = require('../middleware/auth');

// Get all lectures
router.get('/', auth, lectureController.getAllLectures);

// Get lecture by ID
router.get('/:id', auth, lectureController.getLectureById);

// Create new lecture
router.post('/', auth, lectureController.createLecture);

// Update lecture
router.put('/:id', auth, lectureController.updateLecture);

// Delete lecture
router.delete('/:id', auth, lectureController.deleteLecture);

module.exports = router;
