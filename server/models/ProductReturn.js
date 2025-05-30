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
  returnNoteNumber: {
    type: String,
    unique: true
  },
  returnNotePath: {
    type: String
  },
  reason: {
    type: String,
    enum: ['damaged', 'expired', 'excess'],
    required: [true, 'Please provide a reason for the return']
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  date: {
    type: Date,
    required: [true, 'Please provide a date for the return'],
    default: Date.now
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('ProductReturn', ProductReturnSchema); 