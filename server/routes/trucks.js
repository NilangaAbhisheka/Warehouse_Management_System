const express = require('express');
const {
  getTrucks,
  getTruck,
  createTruck,
  updateTruck,
  deleteTruck
} = require('../controllers/trucks');

const router = express.Router();

// Import middleware
const { protect, authorize } = require('../middleware/auth');

// Protect all routes
router.use(protect);

// Restrict access to owner and warehouse_manager
router
  .route('/')
  .get(authorize('admin', 'owner', 'warehouse_manager'), getTrucks)
  .post(authorize('admin', 'owner', 'warehouse_manager'), createTruck);

router
  .route('/:id')
  .get(authorize('admin', 'owner', 'warehouse_manager'), getTruck)
  .put(authorize('admin', 'owner', 'warehouse_manager'), updateTruck)
  .delete(authorize('admin', 'owner', 'warehouse_manager'), deleteTruck);

module.exports = router; 