const express = require('express');
const router = express.Router();
const financialReportController = require('../controllers/financialReportController');
const { protect, authorize } = require('../middleware/auth');

// All routes are protected and require owner/admin access
router.use(protect);
router.use(authorize('owner', 'admin'));

// Get Profit and Loss Statement
router.get('/profit-loss', financialReportController.getProfitAndLoss);

// Get Balance Sheet
router.get('/balance-sheet', financialReportController.getBalanceSheet);

// Get Cash Flow Statement
router.get('/cash-flow', financialReportController.getCashFlow);

module.exports = router; 