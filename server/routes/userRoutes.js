const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticate } = require('../middleware/auth');
const { checkRole } = require('../middleware/roles');

// @route   GET /api/users
// @desc    Get all users
// @access  Private - Admin/Owner only
router.get('/', authenticate, checkRole(['admin', 'owner']), userController.getUsers);

// @route   GET /api/sales-reps
// @desc    Get all sales representatives
// @access  Private - All authenticated users
router.get('/sales-reps', authenticate, userController.getSalesReps);

// Other user routes...

module.exports = router; 