const mongoose = require('mongoose');

const ReturnedProductSchema = new mongoose.Schema({
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: [true, 'Please provide a product ID']
  },
  quantity: {
    type: Number,
    required: [true, 'Please provide the quantity returned'],
    min: [1, 'Quantity returned must be at least 1']
  },
  reason: {
    type: String,
    enum: ['damaged', 'expired', 'rejected', 'other'],
    required: [true, 'Please provide a reason for the return']
  },
  customReason: {
    type: String,
    required: function() {
      return this.reason === 'other';
    }
  }
});

const ProductReturnSchema = new mongoose.Schema({
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    required: [true, 'Please provide a customer ID']
  },
  salesRepId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Please provide a sales rep ID']
  },
  returnedProducts: [ReturnedProductSchema],
  invoiceNumber: {
    type: String,
    unique: true,
    required: true
  },
  invoicePath: {
    type: String
  },
  totalItems: {
    type: Number,
    required: true,
    default: 0
  },
  status: {
    type: String,
    enum: ['pending', 'processed', 'cancelled'],
    default: 'pending'
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Pre-save middleware to calculate total items
ProductReturnSchema.pre('save', function(next) {
  this.totalItems = this.returnedProducts.reduce((sum, product) => sum + product.quantity, 0);
  next();
});

module.exports = mongoose.model('ProductReturn', ProductReturnSchema); 