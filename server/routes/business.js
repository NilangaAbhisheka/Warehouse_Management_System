const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');

// Import controllers
const {
  getBusinessMetrics,
  getSalesData,
  getInventoryData,
  getOrdersData
} = require('../controllers/businessController');

// All routes are protected and only accessible by owner and admin
router.use(protect);
router.use(authorize('owner', 'admin'));

// Routes
router.get('/metrics', getBusinessMetrics);
router.get('/sales', getSalesData);
router.get('/inventory', getInventoryData);
router.get('/orders', getOrdersData);

module.exports = router; 