const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { check, validationResult } = require('express-validator');
const ActivityLog = require('../models/ActivityLog');
const User = require('../models/User');

// @route   GET api/logs
// @desc    Get activity logs with filters
// @access  Private (Admin only)
router.get('/', protect, async (req, res) => {
  try {
    // Check if user is admin
    const user = await User.findById(req.user.id);
    if (user.role !== 'admin') {
      return res.status(403).json({ msg: 'Access denied. Admin only.' });
    }

    const { startDate, endDate, action, userId } = req.query;
    let query = {};

    // Apply filters if provided
    if (startDate && endDate) {
      query.createdAt = { $gte: new Date(startDate), $lte: new Date(endDate) };
    } else if (startDate) {
      query.createdAt = { $gte: new Date(startDate) };
    } else if (endDate) {
      query.createdAt = { $lte: new Date(endDate) };
    }

    if (action) {
      query.action = action;
    }

    if (userId) {
      query.userId = userId;
    }

    const logs = await ActivityLog.find(query)
      .sort({ createdAt: -1 }) // Most recent first
      .limit(req.query.limit ? parseInt(req.query.limit) : 100);

    res.json(logs);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET api/logs/export
// @desc    Export logs as CSV
// @access  Private (Admin only)
router.get('/export', protect, async (req, res) => {
  try {
    // Check if user is admin
    const user = await User.findById(req.user.id);
    if (user.role !== 'admin') {
      return res.status(403).json({ msg: 'Access denied. Admin only.' });
    }

    const { startDate, endDate, action, userId } = req.query;
    let query = {};

    // Apply filters if provided
    if (startDate && endDate) {
      query.createdAt = { $gte: new Date(startDate), $lte: new Date(endDate) };
    } else if (startDate) {
      query.createdAt = { $gte: new Date(startDate) };
    } else if (endDate) {
      query.createdAt = { $lte: new Date(endDate) };
    }

    if (action) {
      query.action = action;
    }

    if (userId) {
      query.userId = userId;
    }

    const logs = await ActivityLog.find(query).sort({ createdAt: -1 });

    // Generate CSV header
    let csv = 'User,Action,Details,IP,Timestamp\n';

    // Add data rows
    logs.forEach(log => {
      csv += `"${log.username}","${log.action}","${log.details}","${log.ip || ''}","${log.createdAt}"\n`;
    });

    // Set headers for CSV download
    res.header('Content-Type', 'text/csv');
    res.header('Content-Disposition', 'attachment; filename=activity_logs.csv');
    
    res.send(csv);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   POST api/logs
// @desc    Add a new log entry (mainly for testing)
// @access  Private (Admin only)
router.post('/', [
  protect,
  [
    check('action', 'Action is required').not().isEmpty(),
    check('details', 'Details are required').not().isEmpty()
  ]
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    // Check if user is admin
    const user = await User.findById(req.user.id);
    if (user.role !== 'admin') {
      return res.status(403).json({ msg: 'Access denied. Admin only.' });
    }

    const { action, details } = req.body;

    const newLog = new ActivityLog({
      userId: req.user.id,
      username: user.name,
      action,
      details,
      ip: req.ip
    });

    const log = await newLog.save();
    res.json(log);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router; 