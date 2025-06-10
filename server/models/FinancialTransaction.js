const mongoose = require('mongoose');

const financialTransactionSchema = new mongoose.Schema({
  type: {
    type: String,
    required: true,
    enum: ['sale', 'purchase', 'expense', 'income', 'asset', 'liability']
  },
  amount: {
    type: Number,
    required: true
  },
  category: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  date: {
    type: Date,
    required: true,
    default: Date.now
  },
  referenceId: {
    type: mongoose.Schema.Types.ObjectId,
    refPath: 'referenceModel'
  },
  referenceModel: {
    type: String,
    enum: ['SalesEntry', 'Product', 'Customer', 'User']
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'cancelled'],
    default: 'completed'
  },
  metadata: {
    type: Map,
    of: mongoose.Schema.Types.Mixed
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Index for efficient date-based queries
financialTransactionSchema.index({ date: 1 });
financialTransactionSchema.index({ type: 1, date: 1 });
financialTransactionSchema.index({ category: 1, date: 1 });

module.exports = mongoose.model('FinancialTransaction', financialTransactionSchema); 