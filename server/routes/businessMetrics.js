const express = require('express');
const router = express.Router();
const { getMetrics, updateMetrics } = require('../controllers/businessMetricsController');
const { protect, authorize } = require('../middleware/auth');

// Get business metrics (owner only)
router.get('/', protect, authorize('owner'), getMetrics);

// Update business metrics (owner only)
router.post('/update', protect, authorize('owner'), updateMetrics);

module.exports = router; 