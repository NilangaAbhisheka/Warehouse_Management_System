const mongoose = require('mongoose');

const truckSchema = new mongoose.Schema({
  truckNumber: {
    type: String,
    required: [true, 'Truck number is required'],
    unique: true,
    trim: true
  },
  licensePlate: {
    type: String,
    required: [true, 'License plate is required'],
    unique: true,
    trim: true
  },
  capacity: {
    type: Number,
    required: [true, 'Capacity is required']
  },
  type: {
    type: String,
    enum: ['box', 'refrigerated', 'flatbed'],
    default: 'box'
  },
  routeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Route',
    required: [true, 'Please assign a route']
  },
  salesRepId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Please assign a sales representative']
  },
  status: {
    type: String,
    enum: ['active', 'maintenance', 'inactive'],
    default: 'active'
  },
  documents: {
    registration: {
      path: String,
      uploadDate: Date
    },
    insurance: {
      path: String,
      uploadDate: Date
    }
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

// Update the updatedAt timestamp before saving
truckSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Truck', truckSchema); 