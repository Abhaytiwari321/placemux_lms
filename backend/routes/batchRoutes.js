const express = require('express');
const router = express.Router();
const batchController = require('../controllers/batchController');

// Get all batches
router.get('/', batchController.getAllBatches);

// Create a batch (Admin)
router.post('/', batchController.createBatch);

// Update a batch (Admin) - e.g. assign courses
router.put('/:id', batchController.updateBatch);

// Get courses for a specific batch
router.get('/:name/courses', batchController.getBatchCourses);

module.exports = router;
