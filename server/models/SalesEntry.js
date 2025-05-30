const mongoose = require('mongoose');

const SalesEntrySchema = new mongoose.Schema({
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
    required: [true, 'Please provide the quantity sold'],
    min: [1, 'Quantity sold must be at least 1']
  },
  totalPrice: {
    type: Number,
    required: [true, 'Please provide the total price of the sale'],
    min: [0, 'Total price cannot be negative']
  },
  invoiceId: {
    type: String,
    required: [true, 'Please provide an invoice ID']
  },
  invoiceGroup: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'InvoiceGroup',
    required: [true, 'Please provide an invoice group ID']
  },
  invoiceNumber: {
    type: String,
    unique: true
  },
  invoicePath: {
    type: String
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  date: {
    type: Date,
    required: [true, 'Please provide a date for the sales entry'],
    default: Date.now
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('SalesEntry', SalesEntrySchema); 