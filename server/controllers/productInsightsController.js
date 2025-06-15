const Order = require('../models/Order');
const ProductReturn = require('../models/ProductReturn');

// Get top and bottom selling products
exports.getProductSalesRankings = async (req, res) => {
  try {
    const { startDate, endDate, limit = 5 } = req.query;
    const dateFilter = {};
    
    if (startDate && endDate) {
      dateFilter.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const salesAggregation = await Order.aggregate([
      { $match: dateFilter },
      { $unwind: '$products' },
      {
        $group: {
          _id: '$products.product',
          totalQuantity: { $sum: '$products.quantity' },
          totalAmount: { $sum: { $multiply: ['$products.quantity', '$products.price'] } }
        }
      },
      {
        $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: '_id',
          as: 'productDetails'
        }
      },
      { $unwind: '$productDetails' },
      {
        $project: {
          _id: 1,
          name: '$productDetails.name',
          sku: '$productDetails.sku',
          totalQuantity: 1,
          totalAmount: 1,
          currentStock: '$productDetails.quantity'
        }
      }
    ]);

    const sortedSales = salesAggregation.sort((a, b) => b.totalQuantity - a.totalQuantity);
    const topSelling = sortedSales.slice(0, limit);
    const bottomSelling = sortedSales.slice(-limit).reverse();

    res.json({
      success: true,
      data: {
        topSelling,
        bottomSelling
      }
    });
  } catch (err) {
    console.error('Error in getProductSalesRankings:', err);
    res.status(500).json({
      success: false,
      error: 'Error fetching product sales rankings'
    });
  }
};

// Get fast and slow moving products
exports.getProductMovementAnalysis = async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    const salesVelocity = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate }
        }
      },
      { $unwind: '$products' },
      {
        $group: {
          _id: '$products.product',
          totalQuantity: { $sum: '$products.quantity' },
          daysActive: { $addToSet: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } } }
        }
      },
      {
        $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: '_id',
          as: 'productDetails'
        }
      },
      { $unwind: '$productDetails' },
      {
        $project: {
          _id: 1,
          name: '$productDetails.name',
          sku: '$productDetails.sku',
          totalQuantity: 1,
          daysActive: 1,
          currentStock: '$productDetails.quantity',
          dailyAverage: {
            $divide: ['$totalQuantity', { $size: '$daysActive' }]
          }
        }
      }
    ]);

    // Calculate average daily sales across all products
    const avgDailySales = salesVelocity.reduce((acc, curr) => acc + curr.dailyAverage, 0) / salesVelocity.length;

    // Categorize products
    const fastMoving = salesVelocity.filter(p => p.dailyAverage > avgDailySales);
    const slowMoving = salesVelocity.filter(p => p.dailyAverage <= avgDailySales);

    res.json({
      success: true,
      data: {
        fastMoving,
        slowMoving,
        averageDailySales: avgDailySales
      }
    });
  } catch (err) {
    console.error('Error in getProductMovementAnalysis:', err);
    res.status(500).json({
      success: false,
      error: 'Error analyzing product movement'
    });
  }
};

// Get return rates for products
exports.getProductReturnRates = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const dateFilter = {};
    
    if (startDate && endDate) {
      dateFilter.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const returnRates = await ProductReturn.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: '$productId',
          totalReturns: { $sum: '$quantity' }
        }
      },
      {
        $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: '_id',
          as: 'productDetails'
        }
      },
      { $unwind: '$productDetails' },
      {
        $lookup: {
          from: 'orders',
          let: { productId: '$_id' },
          pipeline: [
            { $unwind: '$products' },
            {
              $match: {
                $expr: { $eq: ['$products.product', '$$productId'] }
              }
            },
            {
              $group: {
                _id: null,
                totalSold: { $sum: '$products.quantity' }
              }
            }
          ],
          as: 'salesData'
        }
      },
      {
        $project: {
          _id: 1,
          name: '$productDetails.name',
          sku: '$productDetails.sku',
          totalReturns: 1,
          totalSold: { $arrayElemAt: ['$salesData.totalSold', 0] },
          returnRate: {
            $multiply: [
              {
                $divide: [
                  '$totalReturns',
                  { $max: [{ $arrayElemAt: ['$salesData.totalSold', 0] }, 1] }
                ]
              },
              100
            ]
          }
        }
      },
      { $sort: { returnRate: -1 } }
    ]);

    res.json({
      success: true,
      data: returnRates
    });
  } catch (err) {
    console.error('Error in getProductReturnRates:', err);
    res.status(500).json({
      success: false,
      error: 'Error calculating product return rates'
    });
  }
}; 