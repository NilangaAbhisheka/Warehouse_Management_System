const mongoose = require('mongoose');

const SystemConfigSchema = new mongoose.Schema({
  // Feature flags for module toggles
  featureFlags: {
    type: Map,
    of: Boolean,
    default: new Map([
      ['inventory_management', true],
      ['sales_management', true],
      ['route_management', true],
      ['reporting', true],
      ['mobile_app', true]
    ])
  },
  
  // Notification preferences
  notificationPreferences: {
    email: {
      enabled: { type: Boolean, default: true },
      recipients: [{ type: String, match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ }],
      types: {
        inventory_alerts: { type: Boolean, default: true },
        system_alerts: { type: Boolean, default: true },
        backup_notifications: { type: Boolean, default: true },
        user_activity: { type: Boolean, default: false }
      }
    },
    sms: {
      enabled: { type: Boolean, default: false },
      phoneNumbers: [{ type: String, match: /^\+[1-9]\d{1,14}$/ }],
      types: {
        inventory_alerts: { type: Boolean, default: false },
        system_alerts: { type: Boolean, default: false },
        backup_notifications: { type: Boolean, default: false },
        user_activity: { type: Boolean, default: false }
      }
    }
  },

  // System settings
  systemSettings: {
    timezone: {
      type: String,
      default: 'UTC',
      required: true
    },
    currency: {
      type: String,
      default: 'USD',
      required: true
    },
    language: {
      type: String,
      default: 'en',
      required: true
    },
    dateFormat: {
      type: String,
      default: 'YYYY-MM-DD',
      required: true
    },
    timeFormat: {
      type: String,
      default: '24h',
      enum: ['12h', '24h'],
      required: true
    }
  },

  // Audit trail
  lastModifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'user',
    required: true
  },
  lastModifiedAt: {
    type: Date,
    default: Date.now
  },
  configHistory: [{
    modifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'user',
      required: true
    },
    modifiedAt: {
      type: Date,
      default: Date.now
    },
    changes: {
      type: Map,
      of: mongoose.Schema.Types.Mixed,
      required: true
    }
  }]
}, {
  timestamps: true
});

// Middleware to track changes
SystemConfigSchema.pre('save', function(next) {
  if (this.isModified()) {
    const changes = this.getChanges();
    if (Object.keys(changes).length > 0) {
      this.configHistory.push({
        modifiedBy: this.lastModifiedBy,
        changes: changes
      });
    }
  }
  next();
});

// Method to get changes
SystemConfigSchema.methods.getChanges = function() {
  const changes = new Map();
  this.modifiedPaths().forEach(path => {
    changes.set(path, this[path]);
  });
  return changes;
};

module.exports = mongoose.model('systemconfig', SystemConfigSchema); 