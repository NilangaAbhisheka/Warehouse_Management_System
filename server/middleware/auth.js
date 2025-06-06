const jwt = require('jsonwebtoken');
const asyncHandler = require('./async');
const User = require('../models/User');

/**
 * Authentication middleware to verify user is logged in
 */
exports.protect = asyncHandler(async (req, res, next) => {
  let token;

  // Get token from header
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }
  // Check if no token
  if (!token) {
    return res.status(401).json({ 
      success: false,
      error: 'Not authorized to access this route' 
    });
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret_key_here');
    // Get user from token
    req.user = await User.findById(decoded.id);
    next();
  } catch {
    return res.status(401).json({ 
      success: false,
      error: 'Not authorized to access this route' 
    });
  }
});

/**
 * Authorization middleware to restrict access based on user role
 * @param {...string} roles - Roles allowed to access the route
 * @returns {function} Express middleware function
 */
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: `User role ${req.user.role} is not authorized to access this route`
      });
    }
    next();
  };
}; 