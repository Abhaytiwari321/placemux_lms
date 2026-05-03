const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');

// Create User (Admin)
router.post('/', userController.createUser);

// Update User (Admin)
router.put('/:id', userController.updateUser);

// Get a single user (Admin)
router.get('/:id', userController.getUserById);

// Get all users (Admin/Filtered)
router.get('/', userController.getAllUsers);

// Mock Login logic
router.post('/login', userController.loginUser);

// Toggle User Status (Admin)
router.put('/:id/toggle-status', userController.toggleUserStatus);

// Delete User (Admin)
router.delete('/:id', userController.deleteUser);

module.exports = router;
