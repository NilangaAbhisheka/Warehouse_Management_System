const Sale = require('../models/Sale');
const Product = require('../models/Product');
const Order = require('../models/Order');
const asyncHandler = require('../middleware/async');

// @desc    Get business overview metrics
// @route   GET /api/business/metrics
// @access  Private/Owner/Admin
exports.getBusinessMetrics = asyncHandler(async (req, res) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);

  // Calculate metrics
  const [revenue, lastMonthRevenue] = await Promise.all([
    Sale.aggregate([
      { $match: { createdAt: { $gte: startOfMonth } } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]),
    Sale.aggregate([
      { $match: { createdAt: { $gte: lastMonth, $lt: startOfMonth } } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ])
  ]);

  const currentRevenue = revenue[0]?.total || 0;
  const previousRevenue = lastMonthRevenue[0]?.total || 0;
  const revenueTrend = previousRevenue === 0 ? 0 : 
    ((currentRevenue - previousRevenue) / previousRevenue * 100).toFixed(1);

  // Calculate profit (assuming 30% profit margin for simplicity)
  const profit = currentRevenue * 0.3;
  const previousProfit = previousRevenue * 0.3;
  const profitTrend = previousProfit === 0 ? 0 :
    ((profit - previousProfit) / previousProfit * 100).toFixed(1);

  // Calculate conversion rate
  const [totalVisits, totalSales] = await Promise.all([
    // This should come from your analytics system
    Promise.resolve(1000), // Placeholder
    Sale.countDocuments({ createdAt: { $gte: startOfMonth } })
  ]);

  const conversionRate = ((totalSales / totalVisits) * 100).toFixed(1);

  res.status(200).json({
    success: true,
    data: {
      revenue: currentRevenue,
      revenueTrend: parseFloat(revenueTrend),
      profit,
      profitTrend: parseFloat(profitTrend),
      conversionRate: parseFloat(conversionRate),
      lastUpdated: new Date()
    }
  });
});

// @desc    Get sales data
// @route   GET /api/business/sales
// @access  Private/Owner/Admin
exports.getSalesData = asyncHandler(async (req, res) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const startOfWeek = new Date(today);
  startOfWeek.setDate(today.getDate() - today.getDay());

  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

  // Get sales trends for the last 30 days
  const thirtyDaysAgo = new Date(today);
  thirtyDaysAgo.setDate(today.getDate() - 30);

  const [
    todaySales,
    yesterdaySales,
    salesTrends,
    topCategories,
    bestSellers
  ] = await Promise.all([
    // Today's sales
    Sale.aggregate([
      { $match: { createdAt: { $gte: today } } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]),
    // Yesterday's sales
    Sale.aggregate([
      { 
        $match: { 
          createdAt: { 
            $gte: new Date(today.getTime() - 24 * 60 * 60 * 1000),
            $lt: today
          } 
        } 
      },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]),
    // Sales trends
    Sale.aggregate([
      {
        $match: { createdAt: { $gte: thirtyDaysAgo } }
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          amount: { $sum: '$totalAmount' }
        }
      },
      { $sort: { _id: 1 } }
    ]),
    // Top categories
    Sale.aggregate([
      {
        $match: { createdAt: { $gte: startOfMonth } }
      },
      {
        $lookup: {
          from: 'products',
          localField: 'productId',
          foreignField: '_id',
          as: 'product'
        }
      },
      {
        $unwind: '$product'
      },
      {
        $group: {
          _id: '$product.category',
          value: { $sum: '$totalAmount' }
        }
      },
      {
        $project: {
          name: '$_id',
          value: 1,
          _id: 0
        }
      },
      { $sort: { value: -1 } },
      { $limit: 5 }
    ]),
    // Best sellers
    Sale.aggregate([
      {
        $match: { createdAt: { $gte: startOfMonth } }
      },
      {
        $lookup: {
          from: 'products',
          localField: 'productId',
          foreignField: '_id',
          as: 'product'
        }
      },
      {
        $unwind: '$product'
      },
      {
        $group: {
          _id: '$productId',
          name: { $first: '$product.name' },
          soldCount: { $sum: '$quantity' },
          revenue: { $sum: '$totalAmount' }
        }
      },
      { $sort: { soldCount: -1 } },
      { $limit: 5 }
    ])
  ]);

  const todayTotal = todaySales[0]?.total || 0;
  const yesterdayTotal = yesterdaySales[0]?.total || 0;
  const todayTrend = yesterdayTotal === 0 ? 0 :
    ((todayTotal - yesterdayTotal) / yesterdayTotal * 100).toFixed(1);

  res.status(200).json({
    success: true,
    data: {
      today: todayTotal,
      todayTrend: parseFloat(todayTrend),
      trends: salesTrends.map(item => ({
        date: item._id,
        amount: item.amount
      })),
      categories: topCategories,
      bestSellers: bestSellers.map(item => ({
        id: item._id,
        name: item.name,
        soldCount: item.soldCount,
        revenue: item.revenue
      }))
    }
  });
});

// @desc    Get inventory data
// @route   GET /api/business/inventory
// @access  Private/Owner/Admin
exports.getInventoryData = asyncHandler(async (req, res) => {
  const [
    totalItems,
    categories,
    lowStock,
    recentChanges
  ] = await Promise.all([
    Product.countDocuments(),
    Product.distinct('category').then(cats => cats.length),
    Product.find({ quantity: { $lt: 10 } })
      .select('name quantity')
      .limit(5),
    Product.find()
      .sort({ updatedAt: -1 })
      .select('name quantity updatedAt')
      .limit(5)
  ]);

  res.status(200).json({
    success: true,
    data: {
      totalItems,
      categories,
      lowStock: lowStock.map(item => ({
        id: item._id,
        name: item.name,
        quantity: item.quantity
      })),
      recentChanges: recentChanges.map(item => ({
        id: item._id,
        productName: item.name,
        quantity: item.quantity,
        timestamp: item.updatedAt,
        type: item.quantity > 10 ? 'added' : 'removed'
      }))
    }
  });
});

// @desc    Get orders data
// @route   GET /api/business/orders
// @access  Private/Owner/Admin
exports.getOrdersData = asyncHandler(async (req, res) => {
  const [
    totalOrders,
    deliveredOrders,
    cancelledOrders
  ] = await Promise.all([
    Order.countDocuments(),
    Order.countDocuments({ status: 'delivered' }),
    Order.countDocuments({ status: 'cancelled' })
  ]);

  res.status(200).json({
    success: true,
    data: {
      total: totalOrders,
      delivered: deliveredOrders,
      cancelled: cancelledOrders
    }
  });
});

// @desc    Get daily revenue data
// @route   GET /api/business/daily-revenue
// @access  Private/Owner/Admin
exports.getDailyRevenue = asyncHandler(async (req, res) => {
  const last7Days = new Date();
  last7Days.setDate(last7Days.getDate() - 7);

  const dailyRevenue = await Sale.aggregate([
    { 
      $match: { 
        createdAt: { $gte: last7Days }
      }
    },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        revenue: { $sum: '$totalAmount' }
      }
    },
    { $sort: { _id: 1 } }
  ]);

  res.status(200).json({
    success: true,
    data: dailyRevenue
  });
});

// @desc    Get inventory status
// @route   GET /api/business/inventory-status
// @access  Private/Owner/Admin
exports.getInventoryStatus = asyncHandler(async (req, res) => {
  const inventoryStatus = await Product.aggregate([
    {
      $group: {
        _id: null,
        totalValue: { $sum: { $multiply: ['$price', '$quantity'] } },
        averageValue: { $avg: { $multiply: ['$price', '$quantity'] } },
        totalItems: { $sum: '$quantity' }
      }
    }
  ]);

  res.status(200).json({
    success: true,
    data: inventoryStatus[0] || {
      totalValue: 0,
      averageValue: 0,
      totalItems: 0
    }
  });
});

// @desc    Get top selling products
// @route   GET /api/business/top-products
// @access  Private/Owner/Admin
exports.getTopProducts = asyncHandler(async (req, res) => {
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const topProducts = await Sale.aggregate([
    { $match: { createdAt: { $gte: startOfMonth } } },
    { $unwind: '$items' },
    {
      $group: {
        _id: '$items.product',
        totalQuantity: { $sum: '$items.quantity' },
        totalRevenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } }
      }
    },
    { $sort: { totalRevenue: -1 } },
    { $limit: 5 },
    {
      $lookup: {
        from: 'products',
        localField: '_id',
        foreignField: '_id',
        as: 'productInfo'
      }
    },
    {
      $project: {
        name: { $arrayElemAt: ['$productInfo.name', 0] },
        totalQuantity: 1,
        totalRevenue: 1
      }
    }
  ]);

  res.status(200).json({
    success: true,
    data: topProducts
  });
}); 