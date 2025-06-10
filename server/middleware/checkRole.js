const jwt = require('jsonwebtoken');

/**
 * Middleware to check if the authenticated user has one of the specified roles
 * @param {string|string[]} roles - The role(s) required to access the route
 * @returns {function} Express middleware function
 */
module.exports = function(roles) {
  // Convert single role to array for consistent handling
  const allowedRoles = Array.isArray(roles) ? roles : [roles];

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
      
      // Check if user's role is in the allowed roles
      if (!allowedRoles.includes(req.user.role)) {
        return res.status(403).json({ 
          msg: `Access denied: Role ${req.user.role} is not authorized to access this resource. Required roles: ${allowedRoles.join(', ')}` 
        });
      }
      
      next();
    } catch (err) {
      console.error('Error in checkRole middleware:', err.message);
      res.status(401).json({ msg: 'Token is not valid' });
    }
  };
}; 