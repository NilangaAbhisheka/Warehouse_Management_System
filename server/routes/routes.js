const express = require('express');
const {
  getRoutes,
  getRoute,
  createRoute,
  updateRoute,
  deleteRoute
} = require('../controllers/routes');

const router = express.Router();

// Import middleware
const { protect, authorize } = require('../middleware/auth');

// Protect all routes
router.use(protect);

// Restrict access to owner and warehouse_manager
router
  .route('/')
  .get(authorize('admin', 'owner', 'warehouse_manager'), getRoutes)
  .post(authorize('admin', 'owner', 'warehouse_manager'), createRoute);

router
  .route('/:id')
  .get(authorize('admin', 'owner', 'warehouse_manager'), getRoute)
  .put(authorize('admin', 'owner', 'warehouse_manager'), updateRoute)
  .delete(authorize('admin', 'owner', 'warehouse_manager'), deleteRoute);

module.exports = router; 