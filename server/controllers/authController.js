const User = require('../models/User');
const { validationResult } = require('express-validator');
const ActivityLog = require('../models/ActivityLog');

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { email, password } = req.body;

  try {
    // Check if user exists
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      // Log failed login attempt
      try {
        const logEntry = new ActivityLog({
          userId: null,
          username: email,
          action: 'login',
          details: 'Failed login attempt - user not found',
          ip: req.ip
        });
        await logEntry.save();
      } catch (logErr) {
        console.error('Error logging failed login:', logErr);
      }
      
      return res.status(401).json({ errors: [{ msg: 'Invalid credentials' }] });
    }

    // Check if password matches
    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
      // Log failed login attempt
      try {
        const logEntry = new ActivityLog({
          userId: user._id,
          username: user.name,
          action: 'login',
          details: 'Failed login attempt - incorrect password',
          ip: req.ip
        });
        await logEntry.save();
      } catch (logErr) {
        console.error('Error logging failed login:', logErr);
      }
      
      return res.status(401).json({ errors: [{ msg: 'Invalid credentials' }] });
    }

    // Generate JWT
    const token = user.getSignedJwtToken();

    // Log successful login
    try {
      const logEntry = new ActivityLog({
        userId: user._id,
        username: user.name,
        action: 'login',
        details: 'Successful login',
        ip: req.ip
      });
      await logEntry.save();
    } catch (logErr) {
      console.error('Error logging login:', logErr);
    }

    res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    res.status(200).json({
      success: true,
      data: user
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { name, email, password, role } = req.body;

  try {
    // Check if user already exists
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ errors: [{ msg: 'User already exists' }] });
    }

    // Create new user
    user = await User.create({ name, email, password, role });

    // Generate JWT
    const token = user.getSignedJwtToken();

    // Log registration
    try {
      const logEntry = new ActivityLog({
        userId: user._id,
        username: user.name,
        action: 'user_create',
        details: 'User registered',
        ip: req.ip
      });
      await logEntry.save();
    } catch (logErr) {
      console.error('Error logging registration:', logErr);
    }

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server Error' });
  }
}; 