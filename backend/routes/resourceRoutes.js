const express = require('express');
const router = express.Router();
const resourceController = require('../controllers/resourceController');

// Get all resources
router.get('/', resourceController.getAllResources);

// Create new resource
router.post('/', resourceController.createResource);

module.exports = router;
