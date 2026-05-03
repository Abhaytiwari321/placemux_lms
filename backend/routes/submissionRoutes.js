const express = require('express');
const router = express.Router();
const submissionController = require('../controllers/submissionController');

// Get all submissions (Instructor)
router.get('/', submissionController.getAllSubmissions);

// Get all submissions for a specific assignment (Instructor)
router.get('/assignment/:assignmentId', submissionController.getSubmissionsByAssignmentId);

// Get all submissions for a student
router.get('/student/:studentId', submissionController.getSubmissionsByStudentId);

// Check if a student has submitted a specific assignment
router.get('/student/:assignmentId/:studentId', submissionController.checkStudentSubmission);

// Create new submission (Student)
router.post('/', submissionController.createSubmission);

// Update submission grade (Instructor)
router.put('/:id/grade', submissionController.updateSubmissionGrade);

module.exports = router;
