const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { getMetrics } = require('../controllers/analyticsController');

// TEMPORARY: Remove authentication for testing
// TODO: Re-enable authentication once database is set up
// router.use(protect);
// router.use(authorize('admin', 'owner'));

// Routes
router.get('/metrics', getMetrics);

module.exports = router; 