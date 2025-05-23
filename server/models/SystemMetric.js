const mongoose = require('mongoose');

const SystemMetricSchema = new mongoose.Schema({
  type: {
    type: String,
    required: true,
    enum: ['api_response', 'memory_usage', 'cpu_usage', 'disk_usage']
  },
  endpoint: {
    type: String,
    default: null
  },
  value: {
    type: Number,
    required: true
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  createdAt: {
    type: Date,
    default: Date.now,
    expires: 604800 // Auto-delete after 7 days (in seconds)
  }
});

// Index for efficient queries
SystemMetricSchema.index({ type: 1, createdAt: -1 });
SystemMetricSchema.index({ endpoint: 1, createdAt: -1 });

module.exports = mongoose.model('systemmetric', SystemMetricSchema); 