const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { getMetrics } = require('../controllers/analyticsController');

// Protect all routes
router.use(protect);
router.use(authorize('admin', 'owner'));

// Routes
router.get('/metrics', getMetrics);

module.exports = router; 