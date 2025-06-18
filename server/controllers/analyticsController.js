const SalesEntry = require('../models/SalesEntry');
const asyncHandler = require('../middleware/async');

// @desc    Get analytics metrics
// @route   GET /api/analytics/metrics
// @access  Private/Admin (TEMPORARILY DISABLED)
exports.getMetrics = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;
  
  // TEMPORARY: Return mock data when database is not available
  // TODO: Remove this mock data once database is properly set up
  
  // Force mock data for testing - comment out for real database
  throw new Error('Using mock data for testing');
  
  try {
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
  } catch (error) {
    // Return mock data if database query fails
    console.log('Database not available, returning mock data for analytics');
    
    // Generate realistic mock data based on date range
    const start = new Date(startDate);
    const end = new Date(endDate);
    const daysDiff = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    
    const salesByDate = [];
    let totalRevenue = 0;
    let totalOrders = 0;
    
    for (let i = 0; i <= daysDiff; i++) {
      const currentDate = new Date(start);
      currentDate.setDate(start.getDate() + i);
      const dateStr = currentDate.toISOString().split('T')[0];
      
      const orders = Math.floor(Math.random() * 50) + 20; // 20-70 orders per day
      const revenue = orders * (Math.random() * 500 + 300); // $300-800 per order
      
      salesByDate.push({
        date: dateStr,
        revenue: Math.round(revenue),
        orders: orders
      });
      
      totalRevenue += revenue;
      totalOrders += orders;
    }
    
    const mockData = {
      salesByDate,
      metrics: {
        totalRevenue: Math.round(totalRevenue),
        totalOrders,
        avgOrderValue: Math.round(totalRevenue / totalOrders)
      }
    };

    res.json(mockData);
  }
}); 