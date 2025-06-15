const FinancialTransaction = require('../models/FinancialTransaction');
const SalesEntry = require('../models/SalesEntry');

// Helper function to aggregate financial data
const aggregateFinancialData = async (startDate, endDate) => {
  const transactions = await FinancialTransaction.find({
    date: { $gte: startDate, $lte: endDate },
    status: 'completed'
  });

  const sales = await SalesEntry.find({
    date: { $gte: startDate, $lte: endDate }
  });

  // Calculate revenue
  const revenue = sales.reduce((sum, sale) => sum + sale.totalPrice, 0);

  // Calculate COGS
  const cogs = transactions
    .filter(t => t.type === 'purchase')
    .reduce((sum, t) => sum + t.amount, 0);

  // Calculate operating expenses
  const operatingExpenses = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  // Calculate non-operating income/expenses
  const nonOperatingItems = transactions
    .filter(t => t.type === 'income' || t.type === 'expense')
    .filter(t => !['payroll', 'rent', 'utilities', 'marketing'].includes(t.category))
    .reduce((sum, t) => sum + (t.type === 'income' ? t.amount : -t.amount), 0);

  // Calculate assets and liabilities
  const assets = transactions
    .filter(t => t.type === 'asset')
    .reduce((sum, t) => sum + t.amount, 0);

  const liabilities = transactions
    .filter(t => t.type === 'liability')
    .reduce((sum, t) => sum + t.amount, 0);

  return {
    revenue,
    cogs,
    grossProfit: revenue - cogs,
    operatingExpenses,
    netOperatingIncome: revenue - cogs - operatingExpenses,
    nonOperatingItems,
    netIncome: revenue - cogs - operatingExpenses + nonOperatingItems,
    assets,
    liabilities,
    equity: assets - liabilities
  };
};

// Get Profit and Loss Statement
exports.getProfitAndLoss = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const data = await aggregateFinancialData(new Date(startDate), new Date(endDate));
    
    res.json({
      success: true,
      data: {
        revenue: data.revenue,
        cogs: data.cogs,
        grossProfit: data.grossProfit,
        operatingExpenses: data.operatingExpenses,
        netOperatingIncome: data.netOperatingIncome,
        netIncome: data.netIncome
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// Get Balance Sheet
exports.getBalanceSheet = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const data = await aggregateFinancialData(new Date(startDate), new Date(endDate));
    
    res.json({
      success: true,
      data: {
        assets: data.assets,
        liabilities: data.liabilities,
        equity: data.equity
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// Get Cash Flow Statement
exports.getCashFlow = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const transactions = await FinancialTransaction.find({
      date: { $gte: new Date(startDate), $lte: new Date(endDate) },
      status: 'completed'
    });

    const operatingActivities = transactions
      .filter(t => ['sale', 'purchase', 'expense'].includes(t.type))
      .reduce((sum, t) => sum + (t.type === 'sale' ? t.amount : -t.amount), 0);

    const investingActivities = transactions
      .filter(t => t.type === 'asset')
      .reduce((sum, t) => sum + t.amount, 0);

    const financingActivities = transactions
      .filter(t => t.type === 'liability')
      .reduce((sum, t) => sum + t.amount, 0);

    res.json({
      success: true,
      data: {
        operatingActivities,
        investingActivities,
        financingActivities,
        netCashFlow: operatingActivities + investingActivities + financingActivities
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}; 