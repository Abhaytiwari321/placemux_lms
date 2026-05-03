const express = require('express');
const router = express.Router();
const lectureController = require('../controllers/lectureController');

// Get all lectures
router.get('/', lectureController.getAllLectures);

// Get lecture by ID
router.get('/:id', lectureController.getLectureById);

// Create new lecture
router.post('/', lectureController.createLecture);

// Update lecture
router.put('/:id', lectureController.updateLecture);

// Delete lecture
router.delete('/:id', lectureController.deleteLecture);

module.exports = router;
