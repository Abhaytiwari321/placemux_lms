const express = require('express');
const router = express.Router();
const groupTaskController = require('../controllers/groupTaskController');
const auth = require('../middleware/auth');

router.post('/', auth, groupTaskController.createGroupTask);
router.get('/', auth, groupTaskController.getGroupTasks);
router.get('/:id', auth, groupTaskController.getTaskById);
router.put('/:id', auth, groupTaskController.updateGroupTask);
router.delete('/:id', auth, groupTaskController.deleteGroupTask);
router.post('/submit', auth, groupTaskController.submitTask);
router.get('/:taskId/submissions', auth, groupTaskController.getSubmissions);
router.put('/submissions/:id/grade', auth, groupTaskController.gradeTaskSubmission);

module.exports = router;
