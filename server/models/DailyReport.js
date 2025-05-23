const mongoose = require('mongoose');

const DailyReportSchema = new mongoose.Schema({
  truckId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Truck',
    required: [true, 'Please provide a truck ID']
  },
  date: {
    type: Date,
    required: [true, 'Please provide a date for the report'],
    default: Date.now
  },
  productsOut: {
    type: Number,
    required: [true, 'Please provide the number of products sent out'],
    min: [0, 'Products out cannot be negative']
  },
  sold: {
    type: Number,
    required: [true, 'Please provide the number of products sold'],
    min: [0, 'Products sold cannot be negative']
  },
  returned: {
    type: Number,
    required: [true, 'Please provide the number of products returned'],
    min: [0, 'Products returned cannot be negative']
  },
  revenue: {
    type: Number,
    default: 0
  },
  notes: {
    type: String,
    trim: true
  },
  completedRoute: {
    type: Boolean,
    default: false
  },
  actualRoute: {
    waypoints: [{
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point'
      },
      coordinates: {
        type: [Number],
        required: true
      },
      timestamp: {
        type: Date,
        default: Date.now
      }
    }]
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Please provide the user who created this report']
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Virtual for calculating return percentage
DailyReportSchema.virtual('returnPercentage').get(function() {
  if (this.productsOut === 0) return 0;
  return ((this.returned / this.productsOut) * 100).toFixed(2);
});

// Make virtuals show up in JSON and Object
DailyReportSchema.set('toJSON', { virtuals: true });
DailyReportSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('DailyReport', DailyReportSchema); 