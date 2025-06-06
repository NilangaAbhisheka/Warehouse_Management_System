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

// Temporary auth route for development
router.get('/me', (req, res) => {
  res.json({
    success: true,
    data: {
      _id: '123',
      name: 'Admin User',
      email: 'admin@example.com',
      role: 'admin'
    }
  });
});

module.exports = router; 