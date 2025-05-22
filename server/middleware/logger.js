const ActivityLog = require('../models/ActivityLog');
const User = require('../models/User');

// Middleware for logging user activities
const logger = async (req, res, next) => {
  // Store the original send method
  const originalSend = res.send;
  
  // Replace send method with wrapper
  res.send = function(data) {
    // Restore the original method to avoid recursion
    res.send = originalSend;
    
    // Only log for successful requests with authenticated users
    if (res.statusCode >= 200 && res.statusCode < 300 && req.user && req.user.id) {
      logActivity(req, res, data);
    }
    
    // Call the original method
    return res.send(data);
  };
  
  next();
};

// Function to log activities
const logActivity = async (req, _res, _data) => {
  try {
    // Get user information
    const user = await User.findById(req.user.id);
    if (!user) return;
    
    let action = 'other';
    let details = 'Action performed';
    
    // Determine action type and details based on request path and method
    const path = req.path.toLowerCase();
    
    if (path.includes('/api/auth/login')) {
      action = 'login';
      details = 'User logged in';
    } else if (path.includes('/api/auth/logout')) {
      action = 'logout';
      details = 'User logged out';
    } else if (path.includes('/api/products')) {
      if (req.method === 'POST') {
        action = 'product_create';
        details = 'Created new product';
      } else if (req.method === 'PUT') {
        action = 'product_update';
        details = `Updated product: ${req.params.id || 'unknown'}`;
      } else if (req.method === 'DELETE') {
        action = 'product_delete';
        details = `Deleted product: ${req.params.id || 'unknown'}`;
      }
    } else if (path.includes('/api/users')) {
      if (req.method === 'POST') {
        action = 'user_create';
        details = 'Created new user';
      } else if (req.method === 'PUT') {
        action = 'user_update';
        details = `Updated user: ${req.params.id || 'unknown'}`;
      } else if (req.method === 'DELETE') {
        action = 'user_delete';
        details = `Deleted user: ${req.params.id || 'unknown'}`;
      }
    }
    
    // Create log entry
    const logEntry = new ActivityLog({
      userId: user._id,
      username: user.name,
      action,
      details,
      ip: req.ip || 'unknown'
    });
    
    await logEntry.save();
  } catch (err) {
    console.error('Logging error:', err.message);
  }
};

// Export middleware
module.exports = logger; 