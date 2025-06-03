const Sale = require('../models/Sale');
const asyncHandler = require('../middleware/async');

// @desc    Get financial overview
// @route   GET /api/financial/overview
// @access  Private/Owner/Admin
exports.getFinancialOverview = asyncHandler(async (req, res) => {
  const today = new Date();
  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const startOfLastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
  const endOfLastMonth = new Date(today.getFullYear(), today.getMonth(), 0);

  // Get current month's data
  const currentMonthData = await Sale.aggregate([
    {
      $match: {
        createdAt: { $gte: startOfMonth }
      }
    },
    {
      $group: {
        _id: null,
        revenue: { $sum: '$totalAmount' },
        expenses: { $sum: '$totalCost' },
        totalSales: { $sum: 1 }
      }
    }
  ]);

  // Get last month's data for comparison
  const lastMonthData = await Sale.aggregate([
    {
      $match: {
        createdAt: {
          $gte: startOfLastMonth,
          $lt: endOfLastMonth
        }
      }
    },
    {
      $group: {
        _id: null,
        revenue: { $sum: '$totalAmount' },
        expenses: { $sum: '$totalCost' },
        totalSales: { $sum: 1 }
      }
    }
  ]);

  // Calculate metrics
  const currentMonth = currentMonthData[0] || { revenue: 0, expenses: 0, totalSales: 0 };
  const lastMonth = lastMonthData[0] || { revenue: 0, expenses: 0, totalSales: 0 };

  const grossProfit = currentMonth.revenue - currentMonth.expenses;
  const netProfit = grossProfit * 0.85; // Assuming 15% tax rate
  const profitMargin = (currentMonth.revenue > 0) 
    ? ((grossProfit / currentMonth.revenue) * 100).toFixed(2) 
    : 0;

  res.status(200).json({
    success: true,
    data: {
      currentMonth: {
        revenue: currentMonth.revenue,
        expenses: currentMonth.expenses,
        grossProfit,
        netProfit,
        profitMargin,
        totalSales: currentMonth.totalSales
      },
      lastMonth: {
        revenue: lastMonth.revenue,
        expenses: lastMonth.expenses,
        grossProfit: lastMonth.revenue - lastMonth.expenses,
        totalSales: lastMonth.totalSales
      }
    }
  });
});

// @desc    Get expense categories breakdown
// @route   GET /api/financial/expenses
// @access  Private/Owner/Admin
exports.getExpenseBreakdown = asyncHandler(async (req, res) => {
  const startDate = new Date(req.query.startDate || new Date().setMonth(new Date().getMonth() - 1));
  const endDate = new Date(req.query.endDate || new Date());

  const expenses = await Sale.aggregate([
    {
      $match: {
        createdAt: {
          $gte: startDate,
          $lte: endDate
        }
      }
    },
    {
      $group: {
        _id: '$expenseCategory',
        total: { $sum: '$totalCost' }
      }
    }
  ]);

  res.status(200).json({
    success: true,
    data: expenses
  });
});

// @desc    Get monthly comparison data
// @route   GET /api/financial/monthly-comparison
// @access  Private/Owner/Admin
exports.getMonthlyComparison = asyncHandler(async (req, res) => {
  const today = new Date();
  const startOfYear = new Date(today.getFullYear(), 0, 1);

  const monthlyData = await Sale.aggregate([
    {
      $match: {
        createdAt: { $gte: startOfYear }
      }
    },
    {
      $group: {
        _id: { $month: '$createdAt' },
        revenue: { $sum: '$totalAmount' },
        expenses: { $sum: '$totalCost' },
        totalSales: { $sum: 1 }
      }
    },
    {
      $sort: { _id: 1 }
    }
  ]);

  res.status(200).json({
    success: true,
    data: monthlyData
  });
});

// @desc    Get tax summary
// @route   GET /api/financial/tax-summary
// @access  Private/Owner/Admin
exports.getTaxSummary = asyncHandler(async (req, res) => {
  const startDate = new Date(req.query.startDate || new Date().setMonth(new Date().getMonth() - 1));
  const endDate = new Date(req.query.endDate || new Date());

  const sales = await Sale.aggregate([
    {
      $match: {
        createdAt: {
          $gte: startDate,
          $lte: endDate
        }
      }
    },
    {
      $group: {
        _id: null,
        totalRevenue: { $sum: '$totalAmount' },
        totalExpenses: { $sum: '$totalCost' }
      }
    }
  ]);

  const totalRevenue = sales[0]?.totalRevenue || 0;
  const totalExpenses = sales[0]?.totalExpenses || 0;
  const grossProfit = totalRevenue - totalExpenses;

  // Calculate different types of taxes
  const taxSummary = {
    GST: totalRevenue * 0.1, // 10% GST
    incomeTax: grossProfit * 0.3, // 30% income tax
    payrollTax: totalExpenses * 0.05, // 5% payroll tax
    otherTaxes: grossProfit * 0.02 // 2% other taxes
  };

  res.status(200).json({
    success: true,
    data: {
      period: {
        start: startDate,
        end: endDate
      },
      revenue: totalRevenue,
      expenses: totalExpenses,
      grossProfit,
      taxes: taxSummary,
      totalTax: Object.values(taxSummary).reduce((sum, tax) => sum + tax, 0)
    }
  });
}); 