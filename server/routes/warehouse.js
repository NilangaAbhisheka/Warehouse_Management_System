const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const Product = require('../models/Product');
const TruckLoad = require('../models/TruckLoad');
const Transfer = require('../models/Transfer');

// Protect all routes
router.use(protect);

// @desc    Get warehouse statistics
// @route   GET /api/warehouse/stats
// @access  Private (warehouse_manager, admin)
router.get('/stats', authorize('warehouse_manager', 'admin'), async (req, res) => {
  try {
    // Get total products count
    const totalProducts = await Product.countDocuments();

    // Get pending deliveries (truck loads that are not completed)
    const pendingDeliveries = await TruckLoad.countDocuments({
      status: { $in: ['pending', 'in-progress'] }
    });

    // Get transfers in progress
    const transfersInProgress = await Transfer.countDocuments({
      status: 'in-progress'
    });

    // Get items that need reordering (quantity <= reorderLevel)
    const itemsToReorder = await Product.countDocuments({
      $expr: { $lte: ['$quantity', '$reorderLevel'] }
    });

    res.json({
      totalProducts,
      pendingDeliveries,
      transfersInProgress,
      itemsToReorder
    });
  } catch (err) {
    console.error('Error fetching warehouse stats:', err);
    res.status(500).json({ message: 'Server Error' });
  }
});

module.exports = router; 