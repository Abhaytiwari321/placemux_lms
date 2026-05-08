const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const batchController = require('../controllers/batchController');

// Get all batches
router.get('/', auth, batchController.getAllBatches);

// Create a batch (Admin)
router.post('/', auth, batchController.createBatch);

// Update a batch (Admin) - e.g. assign courses
router.put('/:id', auth, batchController.updateBatch);

// Get courses for a specific batch
router.get('/:name/courses', auth, batchController.getBatchCourses);

module.exports = router;
