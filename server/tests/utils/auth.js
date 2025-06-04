const jwt = require('jsonwebtoken');

// Generate test tokens for different user roles
const generateTestToken = (role) => {
  const payload = {
    id: '507f1f77bcf86cd799439011',
    role: role
  };
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' });
};

// Test tokens for different roles
const adminToken = generateTestToken('admin');
const warehouseManagerToken = generateTestToken('warehouse_manager');
const salesRepToken = generateTestToken('sales_rep');
const ownerToken = generateTestToken('owner');

module.exports = {
  adminToken,
  warehouseManagerToken,
  salesRepToken,
  ownerToken,
  generateTestToken
}; 