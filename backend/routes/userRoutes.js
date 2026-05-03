const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const auth = require('../middleware/auth');

// Public Routes
router.post('/login', userController.loginUser);

// Protected Routes (Admin/Self)
router.post('/', auth, userController.createUser);
router.put('/:id', auth, userController.updateUser);
router.get('/:id', auth, userController.getUserById);
router.get('/', auth, userController.getAllUsers);
router.put('/:id/toggle-status', auth, userController.toggleUserStatus);
router.delete('/:id', auth, userController.deleteUser);

module.exports = router;
