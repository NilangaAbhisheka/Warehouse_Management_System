const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const connectDB = require('./config/db');
const dotenv = require('dotenv');
const trackApiPerformance = require('./middleware/performance');

// Load environment variables
dotenv.config();

// Connect to MongoDB
if (process.env.NODE_ENV !== 'test') {
  // Only connect to DB when not testing
  connectDB();
}

// Initialize Express app
const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// Only use morgan logger in development
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
  
  // Track API performance for system monitoring
  app.use(trackApiPerformance);
}

// Define Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/profile', require('./routes/profile'));
app.use('/api/products', require('./routes/products'));
app.use('/api/logs', require('./routes/logs'));
app.use('/api/system', require('./routes/system'));
app.use('/api/trucks', require('./routes/trucks'));
app.use('/api/routes', require('./routes/routes'));
app.use('/api/truckloads', require('./routes/truckLoads'));
app.use('/api/reports', require('./routes/reports'));
app.use('/api/sales', require('./routes/sales'));
app.use('/api/returns', require('./routes/returns'));
app.use('/api/customers', require('./routes/customerRoutes'));

// Serve static files from uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Test route to verify API is accessible
app.get('/api/test', (req, res) => {
  res.json({ msg: 'API is working!' });
});

// Serve static assets in production
if (process.env.NODE_ENV === 'production') {
  // Set static folder
  app.use(express.static(path.join(__dirname, '../client/build')));

  app.get('*', (req, res) => {
    res.sendFile(path.resolve(__dirname, '../client', 'build', 'index.html'));
  });
}

// Initialize PORT
const PORT = process.env.PORT || 5000;

// Start server if not in test mode
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

// Export app for testing
module.exports = app; 