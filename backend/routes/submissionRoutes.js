const express = require('express');
const router = express.Router();
const submissionController = require('../controllers/submissionController');
const auth = require('../middleware/auth');

// Get all submissions (Instructor)
router.get('/', auth, submissionController.getAllSubmissions);

// Get all submissions for a specific assignment (Instructor)
router.get('/assignment/:assignmentId', auth, submissionController.getSubmissionsByAssignmentId);

// Get all submissions for a student
router.get('/student/:studentId', auth, submissionController.getSubmissionsByStudentId);

// Check if a student has submitted a specific assignment
router.get('/student/:assignmentId/:studentId', auth, submissionController.checkStudentSubmission);

// Create new submission (Student)
router.post('/', auth, submissionController.createSubmission);

// Update submission grade (Instructor)
router.put('/:id/grade', auth, submissionController.updateSubmissionGrade);

module.exports = router;
