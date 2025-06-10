const SalesEntry = require('../models/SalesEntry');
const asyncHandler = require('../middleware/async');

// @desc    Get analytics metrics
// @route   GET /api/analytics/metrics
// @access  Private/Admin
exports.getMetrics = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;
  
  // Convert dates to Date objects
  const start = new Date(startDate);
  const end = new Date(endDate);
  
  // Get sales data
  const salesData = await SalesEntry.aggregate([
    {
      $match: {
        date: {
          $gte: start,
          $lte: end
        }
      }
    },
    {
      $group: {
        _id: {
          date: { $dateToString: { format: "%Y-%m-%d", date: "$date" } }
        },
        revenue: { $sum: "$totalPrice" },
        orders: { $sum: 1 }
      }
    },
    {
      $sort: { "_id.date": 1 }
    }
  ]);

  // Get order metrics
  const orderMetrics = await SalesEntry.aggregate([
    {
      $match: {
        date: {
          $gte: start,
          $lte: end
        }
      }
    },
    {
      $group: {
        _id: null,
        totalOrders: { $sum: 1 },
        avgOrderValue: { $avg: "$totalPrice" }
      }
    }
  ]);

  // Format the response
  const formattedData = {
    salesByDate: salesData.map(item => ({
      date: item._id.date,
      revenue: item.revenue,
      orders: item.orders
    })),
    metrics: {
      totalRevenue: salesData.reduce((sum, item) => sum + item.revenue, 0),
      totalOrders: orderMetrics[0]?.totalOrders || 0,
      avgOrderValue: orderMetrics[0]?.avgOrderValue || 0
    }
  };

  res.json(formattedData);
}); 