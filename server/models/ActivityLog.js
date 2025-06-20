const mongoose = require('mongoose');

const ActivityLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'user',
    required: false
  },
  username: {
    type: String,
    required: true
  },
  action: {
    type: String,
    required: true,
    enum: ['login', 'logout', 'product_create', 'product_update', 'product_delete', 'user_create', 'user_update', 'user_delete', 'sales_create', 'sales_update', 'sales_delete', 'other']
  },
  details: {
    type: String,
    required: true
  },
  ip: {
    type: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('activitylog', ActivityLogSchema); 