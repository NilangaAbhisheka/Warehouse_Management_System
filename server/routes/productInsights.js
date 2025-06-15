const express = require('express');
const router = express.Router();
const {
  getProductSalesRankings,
  getProductMovementAnalysis,
  getProductReturnRates
} = require('../controllers/productInsightsController');

// Get top and bottom selling products
router.get('/sales-rankings', getProductSalesRankings);

// Get fast and slow moving products
router.get('/movement-analysis', getProductMovementAnalysis);

// Get return rates for products
router.get('/return-rates', getProductReturnRates);

module.exports = router; 