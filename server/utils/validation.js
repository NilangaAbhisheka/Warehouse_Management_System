const { check } = require('express-validator');

// Customer validation rules
const customerValidationRules = [
  check('shopName', 'Shop name is required').not().isEmpty(),
  check('customerId', 'Customer ID is required').not().isEmpty(),
  check('contactNumbers', 'At least one contact number is required').isArray({ min: 1 }),
  check('contactNumbers.*', 'Contact numbers must be valid').isMobilePhone(),
  check('location', 'Location is required').not().isEmpty(),
  check('address', 'Address is required').not().isEmpty()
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