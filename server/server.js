const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const fs = require('fs');
const connectDB = require('./config/db');
const dotenv = require('dotenv');
const trackApiPerformance = require('./middleware/performance');
const mongoose = require('mongoose');

// Load environment variables
dotenv.config();

// Create required directories
const publicDir = path.join(__dirname, 'public');
const uploadsDir = path.join(__dirname, 'uploads');
const invoicesDir = path.join(uploadsDir, 'invoices');

if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir);
}
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}
if (!fs.existsSync(invoicesDir)) {
  fs.mkdirSync(invoicesDir);
}

// Connect to MongoDB
if (process.env.NODE_ENV !== 'test') {
  connectDB();
}

// Initialize Express app
const app = express();

// CORS configuration
const corsOptions = {
  origin: process.env.NODE_ENV === 'production'
    ? process.env.CLIENT_URL
    : true, // Allow all origins in development
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-auth-token'],
  credentials: true
};

// Middleware
app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
  app.use(trackApiPerformance);
}

// Serve static files from the public directory
app.use(express.static(path.join(__dirname, 'public')));

// Define Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/products', require('./routes/products'));
app.use('/api/sales', require('./routes/sales'));
app.use('/api/orders', require('./routes/sales'));
app.use('/api/system', require('./routes/system'));
app.use('/api/trucks', require('./routes/trucks'));
app.use('/api/routes', require('./routes/routes'));
app.use('/api/truckloads', require('./routes/truckLoads'));
app.use('/api/returns', require('./routes/returns'));
app.use('/api/customers', require('./routes/customerRoutes'));
app.use('/api/warehouse', require('./routes/warehouse'));
app.use('/api/analytics', require('./routes/analytics'));
app.use('/api/business-metrics', require('./routes/businessMetrics'));
app.use('/api/financial-report', require('./routes/financialReport'));
app.use('/api/product-insights', require('./routes/productInsights'));

// Serve static files from uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Test route to verify API is accessible
app.get('/api/test', (req, res) => {
  res.json({ msg: 'API is working' });
});

// Test route to verify database connection
app.get('/api/test/db', async (req, res) => {
  try {
    const dbStatus = mongoose.connection.readyState;
    res.json({
      msg: 'Database check',
      status: dbStatus,
      connected: dbStatus === 1,
      host: mongoose.connection.host
    });
  } catch (err) {
    res.status(500).json({
      msg: 'Database check failed',
      error: err.message
    });
  }
});

// Serve static assets in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../client/build')));

  app.get('*', (req, res) => {
    res.sendFile(path.resolve(__dirname, '../client', 'build', 'index.html'));
  });
}

// Error handling middleware
app.use((err, req, res, _next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    error: 'Server Error'
  });
});

// Initialize PORT
const PORT = process.env.PORT || 5000;
const HOST = '127.0.0.1';

// Start server if not in test mode
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, HOST, () => {
    console.log(`Server running on http://${HOST}:${PORT}`);
  }).on('error', (err) => {
    console.error('Server failed to start:', err);
    process.exit(1);
  });
}

// Export app for testing
module.exports = app;
