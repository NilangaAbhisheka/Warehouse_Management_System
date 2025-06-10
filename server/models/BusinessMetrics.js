const mongoose = require('mongoose');

const businessMetricsSchema = new mongoose.Schema({
  totalSales: {
    type: Number,
    required: true,
    default: 0
  },
  inventoryValue: {
    type: Number,
    required: true,
    default: 0
  },
  activeClients: {
    type: Number,
    required: true,
    default: 0
  },
  profitMargin: {
    type: Number,
    required: true,
    default: 0
  },
  monthlyData: {
    sales: [Number],
    inventoryTurnover: [Number],
    operatingExpenses: [Number]
  },
  quarterlyData: {
    sales: [Number],
    inventoryTurnover: [Number],
    operatingExpenses: [Number]
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('BusinessMetrics', businessMetricsSchema); 