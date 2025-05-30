const mongoose = require('mongoose');

const ProductAssignmentSchema = new mongoose.Schema({
  truckLoadId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'TruckLoad',
    required: [true, 'Truck load is required']
  },
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: [true, 'Product is required']
  },
  quantity: {
    type: Number,
    required: [true, 'Quantity is required'],
    min: [0, 'Quantity must be at least 0']
  },
  sold: {
    type: Number,
    default: 0,
    min: [0, 'Sold quantity cannot be negative']
  },
  returned: {
    type: Number, 
    default: 0,
    min: [0, 'Returned quantity cannot be negative']
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// One product can only be assigned once per truck load
ProductAssignmentSchema.index({ truckLoadId: 1, productId: 1 }, { unique: true });

module.exports = mongoose.model('ProductAssignment', ProductAssignmentSchema); 