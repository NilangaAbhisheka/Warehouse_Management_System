const express = require('express');
const router = express.Router();
const customerController = require('../controllers/customerController');
const { protect, authorize } = require('../middleware/auth');
const { customerValidationRules } = require('../utils/validation');

// Customer routes
router.post('/', [
  protect,
  authorize('owner', 'warehouse_manager', 'sales_rep'),
  customerValidationRules
], customerController.createCustomer);

router.get('/', [
  protect,
  authorize('owner', 'warehouse_manager', 'sales_rep')
], customerController.getCustomers);

router.get('/location', [
  protect,
  authorize('owner', 'warehouse_manager', 'sales_rep')
], customerController.getCustomersByLocation);

router.get('/:id', [
  protect,
  authorize('owner', 'warehouse_manager', 'sales_rep')
], customerController.getCustomerById);

router.put('/:id', [
  protect,
  authorize('owner', 'warehouse_manager', 'sales_rep'),
  customerValidationRules
], customerController.updateCustomer);

router.delete('/:id', [
  protect,
  authorize('owner', 'warehouse_manager')
], customerController.deleteCustomer);

module.exports = router; 