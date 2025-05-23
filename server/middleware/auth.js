const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Authentication middleware to verify user is logged in
 */
exports.protect = async (req, res, next) => {
  try {
    // Get token from header
    const token = req.header('x-auth-token') || 
                 (req.headers.authorization && req.headers.authorization.startsWith('Bearer') 
                  ? req.headers.authorization.split(' ')[1] 
                  : null);

    // Check if no token
    if (!token) {
      return res.status(401).json({ msg: 'No token, authorization denied' });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'defaultsecret');
    
    // Add user from payload
    req.user = {
      id: decoded.id,
      role: decoded.role
    };
    
    next();
  } catch (err) {
    console.error('Error in auth middleware:', err.message);
    res.status(401).json({ msg: 'Token is not valid' });
  }
};

/**
 * Authorization middleware to restrict access based on user role
 * @param {...string} roles - Roles allowed to access the route
 * @returns {function} Express middleware function
 */
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        msg: `User role ${req.user ? req.user.role : 'undefined'} is not authorized to access this route`
      });
    }
    next();
  };
}; 