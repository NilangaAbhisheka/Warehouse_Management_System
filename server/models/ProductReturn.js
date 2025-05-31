const mongoose = require('mongoose');

const ProductReturnSchema = new mongoose.Schema({
  truckLoadId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'TruckLoad',
    required: [true, 'Please provide a truck load ID']
  },
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: [true, 'Please provide a product ID']
  },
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
  },
  invoiceNumber: {
    type: String,
    unique: true,
    required: true,
    default: function() {
      const timestamp = Date.now();
      const randomNum = Math.floor(Math.random() * 1000);
      return `RET-${timestamp}-${randomNum}`;
    }
  },
  invoicePath: {
    type: String
  },
  status: {
    type: String,
    enum: ['pending', 'processed', 'cancelled'],
    default: 'pending'
  },
  date: {
    type: Date,
    default: Date.now
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('ProductReturn', ProductReturnSchema); 