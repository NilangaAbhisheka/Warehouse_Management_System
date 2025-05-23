const express = require('express');
const {
  getTruckLoads,
  getTruckLoad,
  createTruckLoad,
  updateTruckLoad,
  updateProductAssignments,
  deleteTruckLoad,
  getSalesRepTruckLoads,
  getTruckLoadsByDate
} = require('../controllers/truckLoads');

const router = express.Router();

const { protect, authorize } = require('../middleware/auth');

// Protect all routes
router.use(protect);

// Routes available to sales representatives
router
  .route('/salesrep')
  .get(authorize('sales_rep', 'admin'), getSalesRepTruckLoads);

// Route for getting truck loads by date
router
  .route('/date/:date')
  .get(authorize('owner', 'warehouse_manager', 'admin'), getTruckLoadsByDate);

// Routes for product assignments
router
  .route('/:id/products')
  .put(authorize('warehouse_manager', 'admin'), updateProductAssignments);

// Main routes
router
  .route('/')
  .get(authorize('owner', 'warehouse_manager', 'admin'), getTruckLoads)
  .post(authorize('warehouse_manager', 'admin'), createTruckLoad);

router
  .route('/:id')
  .get(authorize('owner', 'warehouse_manager', 'sales_rep', 'admin'), getTruckLoad)
  .put(authorize('warehouse_manager', 'admin'), updateTruckLoad)
  .delete(authorize('warehouse_manager', 'admin'), deleteTruckLoad);

module.exports = router; 