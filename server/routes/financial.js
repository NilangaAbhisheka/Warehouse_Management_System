const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getFinancialOverview,
  getExpenseBreakdown,
  getMonthlyComparison,
  getTaxSummary
} = require('../controllers/financialController');

// All routes are protected and only accessible by owner and admin
router.use(protect);
router.use(authorize('owner', 'admin'));

router.get('/overview', getFinancialOverview);
router.get('/expenses', getExpenseBreakdown);
router.get('/monthly-comparison', getMonthlyComparison);
router.get('/tax-summary', getTaxSummary);

module.exports = router; 