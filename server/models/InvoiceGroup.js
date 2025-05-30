const mongoose = require('mongoose');

const InvoiceGroupSchema = new mongoose.Schema({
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
  truckLoadId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'TruckLoad',
    required: [true, 'Please provide a truck load ID']
  },
  invoiceNumber: {
    type: String,
    unique: true,
    required: [true, 'Please provide an invoice number']
  },
  totalAmount: {
    type: Number,
    required: [true, 'Please provide the total amount'],
    min: [0, 'Total amount cannot be negative']
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'cancelled'],
    default: 'pending'
  },
  invoicePath: {
    type: String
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
InvoiceGroupSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

module.exports = mongoose.model('InvoiceGroup', InvoiceGroupSchema); 