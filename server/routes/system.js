const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const path = require('path');
const fs = require('fs');
const { exec } = require('child_process');
const mongoose = require('mongoose');
const os = require('os');
const SystemMetric = require('../models/SystemMetric');
const SystemConfig = require('../models/SystemConfig');

// @route   GET /api/system/status
// @desc    Get server health information (CPU, memory, uptime)
// @access  Private (Admin only)
router.get('/status', protect, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ msg: 'Access denied. Admin only.' });
    }

    // Calculate system metrics
    const totalMemory = os.totalmem();
    const freeMemory = os.freemem();
    const usedMemory = totalMemory - freeMemory;
    const memoryUsage = (usedMemory / totalMemory) * 100;
    
    // Get CPU information
    const cpus = os.cpus();
    const cpuCount = cpus.length;
    const cpuModel = cpus[0].model;
    const cpuSpeed = cpus[0].speed;
    
    // Calculate server uptime
    const uptime = os.uptime();
    const uptimeHours = Math.floor(uptime / 3600);
    const uptimeMinutes = Math.floor((uptime % 3600) / 60);
    const uptimeSeconds = Math.floor(uptime % 60);
    
    // Get MongoDB connection status
    const mongoStatus = mongoose.connection.readyState;
    const mongoStatusText = {
      0: 'Disconnected',
      1: 'Connected',
      2: 'Connecting',
      3: 'Disconnecting',
      99: 'Uninitialized'
    }[mongoStatus] || 'Unknown';
    
    // Get latest API response metrics if available
    let apiResponseTimes = { average: 0, count: 0 };
    try {
      const metrics = await SystemMetric.find({ type: 'api_response' })
        .sort({ createdAt: -1 })
        .limit(100);
      
      if (metrics.length > 0) {
        const total = metrics.reduce((sum, metric) => sum + metric.value, 0);
        apiResponseTimes = {
          average: total / metrics.length,
          count: metrics.length
        };
      }
    } catch (err) {
      console.error('Error fetching API metrics:', err);
    }
    
    // Return system health data
    res.json({
      success: true,
      serverInfo: {
        hostname: os.hostname(),
        platform: os.platform(),
        release: os.release(),
        type: os.type(),
        arch: os.arch()
      },
      memory: {
        total: totalMemory,
        free: freeMemory,
        used: usedMemory,
        usagePercent: memoryUsage.toFixed(2)
      },
      cpu: {
        model: cpuModel,
        count: cpuCount,
        speed: cpuSpeed
      },
      uptime: {
        total: uptime,
        formatted: `${uptimeHours}h ${uptimeMinutes}m ${uptimeSeconds}s`
      },
      mongodb: {
        status: mongoStatus,
        statusText: mongoStatusText,
        host: mongoose.connection.host,
        name: mongoose.connection.name
      },
      apiResponseTimes
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   POST /api/system/backup
// @desc    Trigger a database backup
// @access  Private (Admin only)
router.post('/backup', protect, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ msg: 'Access denied. Admin only.' });
    }

    // Create backups directory if it doesn't exist
    const backupDir = path.join(__dirname, '..', 'backups');
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true });
    }

    // Create a timestamp for the backup filename
    const timestamp = new Date().toISOString().replace(/:/g, '-');
    const dbName = mongoose.connection.name || 'warehouse-db';
    const backupFileName = `${dbName}-${timestamp}.gz`;
    const backupPath = path.join(backupDir, backupFileName);

    // Get MongoDB connection URI from environment or use default
    const mongoUri = process.env.MONGO_URI || mongoose.connection.client.s.url;
    
    // Execute mongodump command
    const cmd = `mongodump --uri="${mongoUri}" --archive="${backupPath}" --gzip`;
    
    exec(cmd, (error, stdout, stderr) => {
      if (error) {
        console.error(`Backup error: ${error.message}`);
        return res.status(500).json({ 
          success: false, 
          msg: 'Backup failed. See server logs for details.' 
        });
      }
      
      if (stderr) {
        console.log(`Backup stderr: ${stderr}`);
      }
      
      // Save backup metadata
      const backupInfo = {
        fileName: backupFileName,
        path: backupPath,
        size: fs.statSync(backupPath).size,
        timestamp: new Date(),
        createdBy: req.user.id
      };
      
      // Update the last backup timestamp in a file
      const metaPath = path.join(backupDir, 'backup-meta.json');
      let backupsMeta = [];
      
      if (fs.existsSync(metaPath)) {
        try {
          backupsMeta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
        } catch (err) {
          console.error('Error reading backup metadata:', err);
          backupsMeta = [];
        }
      }
      
      // Add current backup and limit to last 10
      backupsMeta.unshift(backupInfo);
      if (backupsMeta.length > 10) {
        // Remove oldest backups beyond the 10 limit
        const toRemove = backupsMeta.splice(10);
        toRemove.forEach(old => {
          try {
            if (fs.existsSync(old.path)) {
              fs.unlinkSync(old.path);
            }
          } catch (err) {
            console.error(`Failed to remove old backup ${old.fileName}:`, err);
          }
        });
      }
      
      fs.writeFileSync(metaPath, JSON.stringify(backupsMeta, null, 2));
      
      res.json({
        success: true,
        msg: 'Backup completed successfully',
        backup: backupInfo
      });
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET /api/system/backups
// @desc    Get list of available backups
// @access  Private (Admin only)
router.get('/backups', protect, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ msg: 'Access denied. Admin only.' });
    }

    const backupDir = path.join(__dirname, '..', 'backups');
    const metaPath = path.join(backupDir, 'backup-meta.json');
    
    if (!fs.existsSync(metaPath)) {
      return res.json({ success: true, backups: [] });
    }
    
    const backupsMeta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
    
    res.json({
      success: true,
      backups: backupsMeta.map(backup => ({
        fileName: backup.fileName,
        timestamp: backup.timestamp,
        size: backup.size
      }))
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET /api/system/backups/:fileName
// @desc    Download a specific backup
// @access  Private (Admin only)
router.get('/backups/:fileName', protect, (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ msg: 'Access denied. Admin only.' });
    }

    const fileName = req.params.fileName;
    const backupDir = path.join(__dirname, '..', 'backups');
    const filePath = path.join(backupDir, fileName);
    
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ msg: 'Backup file not found' });
    }
    
    res.download(filePath);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET /api/system/config
// @desc    Get system configuration
// @access  Private (Admin only)
router.get('/config', protect, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ msg: 'Access denied. Admin only.' });
    }

    let config = await SystemConfig.findOne().populate('lastModifiedBy', 'name email');
    
    if (!config) {
      // Create default config if none exists
      config = new SystemConfig({
        lastModifiedBy: req.user._id
      });
      await config.save();
    }

    res.json(config);
  } catch (err) {
    console.error('Error fetching system config:', err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// @route   PUT /api/system/config/feature-flags
// @desc    Update feature flags
// @access  Private (Admin only)
router.put('/config/feature-flags', protect, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ msg: 'Access denied. Admin only.' });
    }

    const { featureFlags } = req.body;
    
    let config = await SystemConfig.findOne();
    if (!config) {
      config = new SystemConfig();
    }

    config.featureFlags = new Map(Object.entries(featureFlags));
    config.lastModifiedBy = req.user._id;
    await config.save();

    res.json(config);
  } catch (err) {
    console.error('Error updating feature flags:', err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// @route   PUT /api/system/config/notifications
// @desc    Update notification preferences
// @access  Private (Admin only)
router.put('/config/notifications', protect, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ msg: 'Access denied. Admin only.' });
    }

    const { notificationPreferences } = req.body;
    
    let config = await SystemConfig.findOne();
    if (!config) {
      config = new SystemConfig();
    }

    config.notificationPreferences = notificationPreferences;
    config.lastModifiedBy = req.user._id;
    await config.save();

    res.json(config);
  } catch (err) {
    console.error('Error updating notification preferences:', err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// @route   PUT /api/system/config/settings
// @desc    Update system settings
// @access  Private (Admin only)
router.put('/config/settings', protect, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ msg: 'Access denied. Admin only.' });
    }

    const { systemSettings } = req.body;
    
    let config = await SystemConfig.findOne();
    if (!config) {
      config = new SystemConfig();
    }

    config.systemSettings = systemSettings;
    config.lastModifiedBy = req.user._id;
    await config.save();

    res.json(config);
  } catch (err) {
    console.error('Error updating system settings:', err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// @route   GET /api/system/config/history
// @desc    Get configuration change history
// @access  Private (Admin only)
router.get('/config/history', protect, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ msg: 'Access denied. Admin only.' });
    }

    const config = await SystemConfig.findOne()
      .populate({
        path: 'configHistory.modifiedBy',
        select: 'name email'
      });

    if (!config) {
      return res.status(404).json({ msg: 'No configuration found' });
    }

    res.json(config.configHistory);
  } catch (err) {
    console.error('Error fetching config history:', err);
    res.status(500).json({ msg: 'Server error' });
  }
});

module.exports = router; 