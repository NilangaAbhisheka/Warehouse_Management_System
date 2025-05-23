const mongoose = require('mongoose');

const TruckLoadSchema = new mongoose.Schema({
  truckId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Truck',
    required: [true, 'Please provide a truck ID']
  },
  date: {
    type: Date,
    required: [true, 'Please provide a date for the truck load'],
    default: Date.now
  },
  products: [{
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: [true, 'Please provide a product ID']
    },
    quantity: {
      type: Number,
      required: [true, 'Please provide the quantity of product loaded'],
      min: [0, 'Product quantity cannot be negative']
    },
    initialQuantity: {
      type: Number,
      required: [true, 'Please provide the initial quantity of product loaded'],
      min: [0, 'Initial product quantity cannot be negative']
    }
  }],
  status: {
    type: String,
    enum: ['loading', 'in-progress', 'completed'],
    default: 'loading'
  },
  startTime: {
    type: Date,
    default: null
  },
  endTime: {
    type: Date,
    default: null
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Please provide the user who created this truck load']
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('TruckLoad', TruckLoadSchema); 