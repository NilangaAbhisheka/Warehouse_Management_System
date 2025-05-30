const Customer = require('../models/Customer');
const { validationResult } = require('express-validator');
const { customerValidationRules } = require('../utils/validation');

// Create a new customer
exports.createCustomer = async (req, res) => {
  try {
    // Validate request
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: 'Validation failed',
        details: errors.array().map(err => ({
          field: err.path,
          message: err.msg
        }))
      });
    }

    // Ensure location coordinates are valid
    if (!req.body.location || !Array.isArray(req.body.location.coordinates) || req.body.location.coordinates.length !== 2) {
      return res.status(400).json({ 
        error: 'Invalid location coordinates',
        details: 'Location coordinates must be an array of two numbers [longitude, latitude]'
      });
    }

    const customer = new Customer(req.body);
    await customer.save();
    res.status(201).json(customer);
  } catch (error) {
    if (error.code === 11000) {
      res.status(400).json({ 
        error: 'Duplicate entry',
        details: 'Customer ID already exists'
      });
    } else {
      res.status(500).json({ 
        error: 'Server error',
        details: error.message 
      });
    }
  }
};

// Get all customers with pagination and filters
exports.getCustomers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || '';
    const status = req.query.status;

    const query = {};
    if (search) {
      query.$or = [
        { shopName: { $regex: search, $options: 'i' } },
        { customerId: { $regex: search, $options: 'i' } }
      ];
    }
    if (status) {
      query.status = status;
    }

    const customers = await Customer.find(query)
      .skip((page - 1) * limit)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await Customer.countDocuments(query);

    res.json({
      customers,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalCustomers: total
    });
  } catch (error) {
    res.status(500).json({ 
      error: 'Server error',
      details: error.message 
    });
  }
};

// Get customer by ID
exports.getCustomerById = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) {
      return res.status(404).json({ 
        error: 'Not found',
        details: 'Customer not found'
      });
    }
    res.json(customer);
  } catch (error) {
    res.status(500).json({ 
      error: 'Server error',
      details: error.message 
    });
  }
};

// Update customer
exports.updateCustomer = async (req, res) => {
  try {
    // Validate request
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: 'Validation failed',
        details: errors.array().map(err => ({
          field: err.path,
          message: err.msg
        }))
      });
    }

    const customer = await Customer.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!customer) {
      return res.status(404).json({ 
        error: 'Not found',
        details: 'Customer not found'
      });
    }
    res.json(customer);
  } catch (error) {
    if (error.code === 11000) {
      res.status(400).json({ 
        error: 'Duplicate entry',
        details: 'Customer ID already exists'
      });
    } else {
      res.status(500).json({ 
        error: 'Server error',
        details: error.message 
      });
    }
  }
};

// Delete customer
exports.deleteCustomer = async (req, res) => {
  try {
    const customer = await Customer.findByIdAndDelete(req.params.id);
    if (!customer) {
      return res.status(404).json({ 
        error: 'Not found',
        details: 'Customer not found'
      });
    }
    res.json({ message: 'Customer deleted successfully' });
  } catch (error) {
    res.status(500).json({ 
      error: 'Server error',
      details: error.message 
    });
  }
};

// Get customers by location (within radius)
exports.getCustomersByLocation = async (req, res) => {
  try {
    const { longitude, latitude, radius } = req.query;
    if (!longitude || !latitude || !radius) {
      return res.status(400).json({ 
        error: 'Missing parameters',
        details: 'Longitude, latitude, and radius are required'
      });
    }

    const customers = await Customer.find({
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(longitude), parseFloat(latitude)]
          },
          $maxDistance: parseInt(radius) * 1000 // Convert km to meters
        }
      }
    });

    res.json(customers);
  } catch (error) {
    res.status(500).json({ 
      error: 'Server error',
      details: error.message 
    });
  }
}; 