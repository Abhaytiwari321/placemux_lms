const express = require('express');
const router = express.Router();
const batchController = require('../controllers/batchController');

// Get all batches
router.get('/', batchController.getAllBatches);

// Create a batch (Admin)
router.post('/', batchController.createBatch);

module.exports = router;
