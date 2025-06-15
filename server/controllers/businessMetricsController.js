const BusinessMetrics = require('../models/BusinessMetrics');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Customer = require('../models/Customer');

// Helper function to calculate metrics
const calculateMetrics = async () => {
  try {
    // Calculate total sales from orders
    const totalSales = await Order.aggregate([
      { $match: { status: 'delivered' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]);

    // Calculate inventory value
    const inventoryValue = await Product.aggregate([
      { $group: { _id: null, total: { $sum: { $multiply: ['$price', '$quantity'] } } } }
    ]);

    // Count active clients
    const activeClients = await Customer.countDocuments({ status: 'active' });

    // Calculate profit margin (simplified calculation)
    const profitMargin = totalSales[0]?.total ? 
      ((totalSales[0].total - (inventoryValue[0]?.total || 0)) / totalSales[0].total) * 100 : 0;

    // Get monthly data
    const monthlyData = await Order.aggregate([
      { $match: { status: 'delivered' } },
      {
        $group: {
          _id: { $month: '$createdAt' },
          sales: { $sum: '$totalAmount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Get quarterly data using month to calculate quarter
    const quarterlyData = await Order.aggregate([
      { $match: { status: 'delivered' } },
      {
        $group: {
          _id: {
            $switch: {
              branches: [
                { case: { $lte: [{ $month: '$createdAt' }, 3] }, then: 1 },
                { case: { $lte: [{ $month: '$createdAt' }, 6] }, then: 2 },
                { case: { $lte: [{ $month: '$createdAt' }, 9] }, then: 3 }
              ],
              default: 4
            }
          },
          sales: { $sum: '$totalAmount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Format the data
    const formattedMonthlyData = {
      sales: Array(12).fill(0),
      inventoryTurnover: Array(12).fill(0),
      operatingExpenses: Array(12).fill(0)
    };

    const formattedQuarterlyData = {
      sales: Array(4).fill(0),
      inventoryTurnover: Array(4).fill(0),
      operatingExpenses: Array(4).fill(0)
    };

    monthlyData.forEach(item => {
      formattedMonthlyData.sales[item._id - 1] = item.sales;
      // Simplified inventory turnover calculation
      formattedMonthlyData.inventoryTurnover[item._id - 1] = item.count;
      // Simplified operating expenses (30% of sales)
      formattedMonthlyData.operatingExpenses[item._id - 1] = item.sales * 0.3;
    });

    quarterlyData.forEach(item => {
      formattedQuarterlyData.sales[item._id - 1] = item.sales;
      // Simplified inventory turnover calculation
      formattedQuarterlyData.inventoryTurnover[item._id - 1] = item.count;
      // Simplified operating expenses (30% of sales)
      formattedQuarterlyData.operatingExpenses[item._id - 1] = item.sales * 0.3;
    });

    return {
      totalSales: totalSales[0]?.total || 0,
      inventoryValue: inventoryValue[0]?.total || 0,
      activeClients,
      profitMargin,
      monthlyData: formattedMonthlyData,
      quarterlyData: formattedQuarterlyData
    };
  } catch (error) {
    console.error('Error calculating metrics:', error);
    throw error;
  }
};

// Get current business metrics
const getMetrics = async (req, res) => {
  try {
    console.log('Fetching business metrics...');
    
    // First try to get existing metrics
    let metrics = await BusinessMetrics.findOne().sort({ lastUpdated: -1 });
    console.log('Existing metrics:', metrics ? 'Found' : 'Not found');

    // If no metrics exist or they're older than 1 hour, calculate new ones
    if (!metrics || (Date.now() - metrics.lastUpdated.getTime()) > 3600000) {
      console.log('Calculating new metrics...');
      const newMetrics = await calculateMetrics();
      console.log('New metrics calculated:', newMetrics);
      
      metrics = await BusinessMetrics.create({
        ...newMetrics,
        lastUpdated: new Date()
      });
      console.log('New metrics saved to database');
    }

    res.json(metrics);
  } catch (error) {
    console.error('Detailed error in getMetrics:', error);
    res.status(500).json({ 
      message: 'Error fetching business metrics',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Update metrics manually (admin only)
const updateMetrics = async (req, res) => {
  try {
    console.log('Manually updating metrics...');
    const newMetrics = await calculateMetrics();
    console.log('New metrics calculated:', newMetrics);
    
    const metrics = await BusinessMetrics.create({
      ...newMetrics,
      lastUpdated: new Date()
    });
    console.log('New metrics saved to database');
    
    res.json(metrics);
  } catch (error) {
    console.error('Detailed error in updateMetrics:', error);
    res.status(500).json({ 
      message: 'Error updating business metrics',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

module.exports = {
  getMetrics,
  updateMetrics
}; 