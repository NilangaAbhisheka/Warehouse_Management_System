const SystemMetric = require('../models/SystemMetric');

// Middleware to track API response times
const trackApiPerformance = async (req, res, next) => {
  // Skip tracking for monitoring and static endpoints
  if (req.path.startsWith('/api/system') || 
      req.path.includes('favicon') || 
      req.path.startsWith('/static')) {
    return next();
  }

  // Record start time
  const start = Date.now();
  
  // Store original end function
  const originalEnd = res.end;
  
  // Override end function to calculate response time
  res.end = function(...args) {
    // Calculate response time
    const responseTime = Date.now() - start;
    
    // Only log successful responses
    if (res.statusCode >= 200 && res.statusCode < 500) {
      // Store metric asynchronously (don't await to avoid delaying response)
      try {
        const metric = new SystemMetric({
          type: 'api_response',
          endpoint: `${req.method} ${req.baseUrl}${req.path}`,
          value: responseTime,
          metadata: {
            statusCode: res.statusCode,
            method: req.method,
            query: JSON.stringify(req.query),
            userAgent: req.get('user-agent')
          }
        });
        
        metric.save().catch(err => {
          console.error('Error storing API metric:', err);
        });
      } catch (err) {
        console.error('Error creating API metric:', err);
      }
    }
    
    // Call original end function
    return originalEnd.apply(this, args);
  };
  
  next();
};

module.exports = trackApiPerformance; 