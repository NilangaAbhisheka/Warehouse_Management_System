const express = require('express');
const {
  getReports,
  getReport,
  createReport,
  updateReport,
  deleteReport,
  getTruckStats
} = require('../controllers/dailyReports');

const router = express.Router();

// Import middleware
const { protect, authorize } = require('../middleware/auth');

// Protect all routes
router.use(protect);

// Special routes
router
  .route('/truck-stats')
  .get(authorize('admin', 'owner', 'warehouse_manager'), getTruckStats);

// Standard CRUD routes
router
  .route('/')
  .get(authorize('admin', 'owner', 'warehouse_manager', 'sales_rep'), getReports)
  .post(authorize('admin', 'owner', 'warehouse_manager', 'sales_rep'), createReport);

router
  .route('/:id')
  .get(authorize('admin', 'owner', 'warehouse_manager', 'sales_rep'), getReport)
  .put(authorize('admin', 'owner', 'warehouse_manager', 'sales_rep'), updateReport)
  .delete(authorize('admin', 'warehouse_manager'), deleteReport);

module.exports = router; 