const express = require('express');
const router = express.Router();
const { login, getMe } = require('../controllers/authController');
const { check } = require('express-validator');
const { protect } = require('../middleware/auth');

// Login user
router.post(
  '/login',
  [
    check('email', 'Please include a valid email').isEmail(),
    check('password', 'Password is required').exists()
  ],
  login
);

// Get current logged in user
router.get('/me', protect, getMe);

module.exports = router; 