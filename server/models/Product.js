const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a product name'],
    trim: true,
    maxlength: [100, 'Name cannot be more than 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Please add a description'],
    maxlength: [500, 'Description cannot be more than 500 characters']
  },
  sku: {
    type: String,
    required: [true, 'Please add a SKU'],
    unique: true,
    trim: true
  },
  category: {
    type: String,
    required: [true, 'Please add a category'],
    enum: [
      'Electronics',
      'Clothing',
      'Food',
      'Beverages',
      'Home',
      'Office',
      'Snacks',
      'Other'
    ]
  },
  price: {
    type: Number,
    required: [true, 'Please add a price'],
    min: [0, 'Price must be greater than 0']
  },
  quantity: {
    type: Number,
    required: [true, 'Please add quantity'],
    min: [0, 'Quantity cannot be negative']
  },
  unit: {
    type: String,
    required: [true, 'Please add a unit'],
    enum: ['piece', 'pcs', 'kg', 'liter', 'meter', 'box']
  },
  reorderPoint: {
    type: Number,
    required: [true, 'Please add reorder point'],
    min: [0, 'Reorder point cannot be negative']
  },
  supplier: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Supplier',
    required: true
  },
  location: {
    warehouse: {
      type: String,
      required: [true, 'Please specify warehouse']
    },
    section: {
      type: String,
      required: [true, 'Please specify section']
    },
    shelf: {
      type: String,
      required: [true, 'Please specify shelf']
    }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  images: [{
    url: {
      type: String,
      required: true
    },
    isMain: {
      type: Boolean,
      default: false
    }
  }],
  lastRestocked: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Create indexes for better query performance
ProductSchema.index({ name: 'text', description: 'text' });
ProductSchema.index({ sku: 1 }, { unique: true });
ProductSchema.index({ category: 1 });
ProductSchema.index({ quantity: 1 });
ProductSchema.index({ 'location.warehouse': 1 });

// Virtual for checking if product is low on stock
ProductSchema.virtual('isLowStock').get(function() {
  return this.quantity <= this.reorderPoint;
});

module.exports = mongoose.model('Product', ProductSchema); 