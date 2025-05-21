const express = require('express');
const {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct
} = require('../controllers/products');

const router = express.Router();

const { protect, authorize } = require('../middleware/auth');

// Public routes (none for products - all are protected)

// Protected routes
// All product routes are protected at minimum, while modification routes have additional role authorization
router.route('/')
  .get(protect, getProducts)
  .post(
    protect, 
    authorize('admin', 'owner', 'warehouse_manager'), 
    createProduct
  );

router.route('/:id')
  .get(protect, getProduct)
  .put(
    protect, 
    authorize('admin', 'owner', 'warehouse_manager'), 
    updateProduct
  )
  .delete(
    protect, 
    authorize('admin', 'owner', 'warehouse_manager'), 
    deleteProduct
  );

module.exports = router; 