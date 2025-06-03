const { check } = require('express-validator');

// Customer validation rules
const customerValidationRules = [
  check('shopName', 'Shop name is required').not().isEmpty(),
  check('customerId', 'Customer ID is required').not().isEmpty(),
  check('contactNumber1', 'Primary contact number is required').not().isEmpty(),
  check('address.street', 'Street address is required').not().isEmpty(),
  check('address.city', 'City is required').not().isEmpty(),
  check('address.state', 'State is required').not().isEmpty(),
  check('address.postalCode', 'Postal code is required').not().isEmpty(),
  check('location.coordinates', 'Location coordinates are required').isArray({ min: 2, max: 2 }),
  check('email').optional().isEmail().withMessage('Please enter a valid email address'),
  check('creditLimit').optional().isNumeric(),
  check('paymentTerms').optional().isIn(['immediate', '7days', '15days', '30days']),
  check('status').optional().isIn(['active', 'inactive', 'suspended'])
];

// Sales entry validation rules
const salesEntryValidationRules = [
  check('truckLoadId', 'Truck load ID is required').not().isEmpty(),
  check('productId', 'Product ID is required').not().isEmpty(),
  check('quantity', 'Quantity must be a positive number').isInt({ min: 1 }),
  check('customerId', 'Customer ID is required').not().isEmpty()
];

// Product return validation rules
const productReturnValidationRules = [
  check('truckLoadId', 'Truck load ID is required').not().isEmpty(),
  check('productId', 'Product ID is required').not().isEmpty(),
  check('quantity', 'Quantity must be a positive number').isInt({ min: 1 }),
  check('customerId', 'Customer ID is required').not().isEmpty(),
  check('reason', 'Valid reason is required').isIn(['damaged', 'expired', 'excess'])
];

module.exports = {
  customerValidationRules,
  salesEntryValidationRules,
  productReturnValidationRules
}; 