const express = require('express');
const router = express.Router();
const groupTaskController = require('../controllers/groupTaskController');
const auth = require('../middleware/auth');

// Create a group task
router.post('/', auth, groupTaskController.createGroupTask);

// Get all group tasks (filters by student/instructor)
router.get('/', auth, groupTaskController.getGroupTasks);

// Get a single group task
router.get('/:id', auth, groupTaskController.getTaskById);

// Update a group task
router.put('/:id', auth, groupTaskController.updateGroupTask);

// Grade a group task submission
router.put('/grade/:id', auth, groupTaskController.gradeTaskSubmission);

// Delete a group task
router.delete('/:id', auth, groupTaskController.deleteGroupTask);
router.post('/submit', auth, groupTaskController.submitTask);
router.get('/:taskId/submissions', auth, groupTaskController.getSubmissions);
router.put('/submissions/:id/grade', auth, groupTaskController.gradeTaskSubmission);

module.exports = router;
