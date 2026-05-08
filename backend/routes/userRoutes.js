const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const auth = require('../middleware/auth');

// Public Routes
router.post('/login', userController.loginUser);
router.post('/forgot-password', userController.forgotPassword);
router.put('/reset-password/:resetToken', userController.resetPassword);

// Protected Routes
router.post('/', auth, userController.createUser);
router.get('/', auth, userController.getAllUsers);
router.get('/batch/:batch', auth, userController.getStudentsByBatch);
router.get('/:id', auth, userController.getUserById);
router.put('/:id', auth, userController.updateUser);
router.put('/:id/toggle-status', auth, userController.toggleUserStatus);
router.delete('/:id', auth, userController.deleteUser);

module.exports = router;
