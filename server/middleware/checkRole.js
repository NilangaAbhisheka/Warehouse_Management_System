const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Middleware to check if the authenticated user has the specified role
 * @param {string} role - The role required to access the route
 * @returns {function} Express middleware function
 */
module.exports = function(role) {
  return async function(req, res, next) {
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
      
      // Check user role
      if (req.user.role !== role) {
        return res.status(403).json({ msg: `Access denied: Role ${req.user.role} is not authorized to access this resource` });
      }
      
      next();
    } catch (err) {
      console.error('Error in checkRole middleware:', err.message);
      res.status(401).json({ msg: 'Token is not valid' });
    }
  };
}; 