const express = require('express');
const router = express.Router();
const { check, validationResult } = require('express-validator');
const { protect, authorize } = require('../middleware/auth');

const TruckLoad = require('../models/TruckLoad');
const Truck = require('../models/Truck');
const Route = require('../models/Route');
const Product = require('../models/Product');
const User = require('../models/User');
const SalesEntry = require('../models/SalesEntry');
const ProductReturn = require('../models/ProductReturn');
const DailyReport = require('../models/DailyReport');

// @route   GET api/sales/today-assignment
// @desc    Get today's truck, route and load assignment for a sales rep
// @access  Private (Sales Rep only)
router.get('/today-assignment', protect, authorize('sales_rep'), async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Find truck assigned to this sales rep
    const truck = await Truck.findOne({ salesRepId: req.user.id });
    
    if (!truck) {
      return res.status(404).json({ msg: 'No truck assignment found for this sales rep' });
    }
    
    // Get the route information
    const route = await Route.findById(truck.routeId);
    
    if (!route) {
      return res.status(404).json({ msg: 'No route found for the assigned truck' });
    }
    
    // Get today's truck load
    const truckLoad = await TruckLoad.findOne({
      truckId: truck._id,
      date: {
        $gte: today,
        $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000)
      }
    }).populate({
      path: 'products.productId',
      model: 'Product'
    });
    
    return res.json({
      truck,
      route,
      truckLoad
    });
    
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET api/sales/summary
// @desc    Get sales summary for current day
// @access  Private (Sales Rep only)
router.get('/summary', protect, authorize('sales_rep'), async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Find truck assigned to this sales rep
    const truck = await Truck.findOne({ salesRepId: req.user.id });
    
    if (!truck) {
      return res.status(404).json({ msg: 'No truck assignment found for this sales rep' });
    }
    
    // Get today's truck load
    const truckLoad = await TruckLoad.findOne({
      truckId: truck._id,
      date: {
        $gte: today,
        $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000)
      }
    });
    
    if (!truckLoad) {
      return res.json({
        productsOut: 0,
        productsSold: 0,
        productsReturned: 0,
        returnPercentage: 0
      });
    }
    
    // Calculate total products out
    const productsOut = truckLoad.products.reduce((total, product) => total + product.initialQuantity, 0);
    
    // Get today's sales
    const sales = await SalesEntry.find({
      truckLoadId: truckLoad._id,
      date: {
        $gte: today,
        $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000)
      }
    });
    
    // Calculate total products sold
    const productsSold = sales.reduce((total, sale) => total + sale.quantity, 0);
    
    // Get today's returns
    const returns = await ProductReturn.find({
      truckLoadId: truckLoad._id,
      date: {
        $gte: today,
        $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000)
      }
    });
    
    // Calculate total products returned
    const productsReturned = returns.reduce((total, returnItem) => total + returnItem.quantity, 0);
    
    // Calculate return percentage
    const returnPercentage = productsOut > 0 ? ((productsReturned / productsOut) * 100).toFixed(2) : 0;
    
    return res.json({
      productsOut,
      productsSold,
      productsReturned,
      returnPercentage
    });
    
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   POST api/sales/start-day
// @desc    Start sales day
// @access  Private (Sales Rep only)
router.post('/start-day', protect, authorize('sales_rep'), async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Find truck assigned to this sales rep
    const truck = await Truck.findOne({ salesRepId: req.user.id });
    
    if (!truck) {
      return res.status(404).json({ msg: 'No truck assignment found for this sales rep' });
    }
    
    // Get today's truck load
    const truckLoad = await TruckLoad.findOne({
      truckId: truck._id,
      date: {
        $gte: today,
        $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000)
      }
    });
    
    if (!truckLoad) {
      return res.status(404).json({ msg: 'No truck load found for today' });
    }
    
    // Update truck load status to in-progress
    truckLoad.status = 'in-progress';
    truckLoad.startTime = new Date();
    await truckLoad.save();
    
    return res.json(truckLoad);
    
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   POST api/sales/end-day
// @desc    End sales day
// @access  Private (Sales Rep only)
router.post('/end-day', protect, authorize('sales_rep'), async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Find truck assigned to this sales rep
    const truck = await Truck.findOne({ salesRepId: req.user.id });
    
    if (!truck) {
      return res.status(404).json({ msg: 'No truck assignment found for this sales rep' });
    }
    
    // Get today's truck load
    const truckLoad = await TruckLoad.findOne({
      truckId: truck._id,
      date: {
        $gte: today,
        $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000)
      }
    });
    
    if (!truckLoad) {
      return res.status(404).json({ msg: 'No truck load found for today' });
    }
    
    // Update truck load status to completed
    truckLoad.status = 'completed';
    truckLoad.endTime = new Date();
    await truckLoad.save();
    
    // Calculate totals for daily report
    const productsOut = truckLoad.products.reduce((total, product) => total + product.initialQuantity, 0);
    
    // Get today's sales
    const sales = await SalesEntry.find({
      truckLoadId: truckLoad._id,
      date: {
        $gte: today,
        $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000)
      }
    });
    
    // Calculate total products sold
    const productsSold = sales.reduce((total, sale) => total + sale.quantity, 0);
    
    // Get today's returns
    const returns = await ProductReturn.find({
      truckLoadId: truckLoad._id,
      date: {
        $gte: today,
        $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000)
      }
    });
    
    // Calculate total products returned
    const productsReturned = returns.reduce((total, returnItem) => total + returnItem.quantity, 0);
    
    // Create daily report
    const dailyReport = new DailyReport({
      truckId: truck._id,
      date: today,
      productsOut,
      sold: productsSold,
      returned: productsReturned,
      completedRoute: true,
      createdBy: req.user.id
    });
    
    await dailyReport.save();
    
    return res.json({
      truckLoad,
      dailyReport
    });
    
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET api/sales/entries/today
// @desc    Get today's sales entries
// @access  Private (Sales Rep only)
router.get('/entries/today', protect, authorize('sales_rep'), async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Find truck assigned to this sales rep
    const truck = await Truck.findOne({ salesRepId: req.user.id });
    
    if (!truck) {
      return res.status(404).json({ msg: 'No truck assignment found for this sales rep' });
    }
    
    // Get today's truck load
    const truckLoad = await TruckLoad.findOne({
      truckId: truck._id,
      date: {
        $gte: today,
        $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000)
      }
    });
    
    if (!truckLoad) {
      return res.json([]);
    }
    
    // Get today's sales entries
    const salesEntries = await SalesEntry.find({
      truckLoadId: truckLoad._id,
      salesRepId: req.user.id,
      date: {
        $gte: today,
        $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000)
      }
    }).populate('productId').sort({ timestamp: -1 });
    
    return res.json(salesEntries);
    
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   POST api/sales/entries
// @desc    Create a new sales entry
// @access  Private (Sales Rep only)
router.post('/entries', [
  protect,
  authorize('sales_rep'),
  [
    check('truckLoadId', 'Truck load ID is required').not().isEmpty(),
    check('productId', 'Product ID is required').not().isEmpty(),
    check('quantity', 'Quantity must be a positive number').isInt({ min: 1 })
  ]
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  
  const { truckLoadId, productId, quantity } = req.body;
  
  try {
    // Check if truck load exists and belongs to this sales rep
    const truck = await Truck.findOne({ salesRepId: req.user.id });
    
    if (!truck) {
      return res.status(404).json({ msg: 'No truck assignment found for this sales rep' });
    }
    
    const truckLoad = await TruckLoad.findById(truckLoadId);
    
    if (!truckLoad) {
      return res.status(404).json({ msg: 'Truck load not found' });
    }
    
    if (truckLoad.truckId.toString() !== truck._id.toString()) {
      return res.status(401).json({ msg: 'Not authorized to access this truck load' });
    }
    
    // Check if product exists in truck load
    const productInLoad = truckLoad.products.find(
      p => p.productId.toString() === productId
    );
    
    if (!productInLoad) {
      return res.status(404).json({ msg: 'Product not found in truck load' });
    }
    
    // Check if there's enough quantity
    if (productInLoad.quantity < quantity) {
      return res.status(400).json({ msg: `Not enough inventory. Only ${productInLoad.quantity} available.` });
    }
    
    // Get product details for price
    const product = await Product.findById(productId);
    
    if (!product) {
      return res.status(404).json({ msg: 'Product not found' });
    }
    
    // Create sales entry
    const totalPrice = product.price * quantity;
    
    const salesEntry = new SalesEntry({
      truckLoadId,
      productId,
      salesRepId: req.user.id,
      quantity,
      totalPrice,
      date: new Date()
    });
    
    await salesEntry.save();
    
    // Update truck load product quantity
    truckLoad.products = truckLoad.products.map(p => {
      if (p.productId.toString() === productId) {
        return {
          ...p,
          quantity: p.quantity - quantity
        };
      }
      return p;
    });
    
    await truckLoad.save();
    
    // Return populated sales entry
    const populatedEntry = await SalesEntry.findById(salesEntry._id).populate('productId');
    
    return res.json(populatedEntry);
    
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET api/sales/returns/today
// @desc    Get today's product returns
// @access  Private (Sales Rep only)
router.get('/returns/today', protect, authorize('sales_rep'), async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Find truck assigned to this sales rep
    const truck = await Truck.findOne({ salesRepId: req.user.id });
    
    if (!truck) {
      return res.status(404).json({ msg: 'No truck assignment found for this sales rep' });
    }
    
    // Get today's truck load
    const truckLoad = await TruckLoad.findOne({
      truckId: truck._id,
      date: {
        $gte: today,
        $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000)
      }
    });
    
    if (!truckLoad) {
      return res.json([]);
    }
    
    // Get today's product returns
    const productReturns = await ProductReturn.find({
      truckLoadId: truckLoad._id,
      salesRepId: req.user.id,
      date: {
        $gte: today,
        $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000)
      }
    }).populate('productId').sort({ timestamp: -1 });
    
    return res.json(productReturns);
    
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   POST api/sales/returns
// @desc    Create a new product return
// @access  Private (Sales Rep only)
router.post('/returns', [
  protect,
  authorize('sales_rep'),
  [
    check('truckLoadId', 'Truck load ID is required').not().isEmpty(),
    check('productId', 'Product ID is required').not().isEmpty(),
    check('quantity', 'Quantity must be a positive number').isInt({ min: 1 }),
    check('reason', 'Valid reason is required').isIn(['damaged', 'expired', 'excess'])
  ]
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  
  const { truckLoadId, productId, quantity, reason } = req.body;
  
  try {
    // Check if truck load exists and belongs to this sales rep
    const truck = await Truck.findOne({ salesRepId: req.user.id });
    
    if (!truck) {
      return res.status(404).json({ msg: 'No truck assignment found for this sales rep' });
    }
    
    const truckLoad = await TruckLoad.findById(truckLoadId);
    
    if (!truckLoad) {
      return res.status(404).json({ msg: 'Truck load not found' });
    }
    
    if (truckLoad.truckId.toString() !== truck._id.toString()) {
      return res.status(401).json({ msg: 'Not authorized to access this truck load' });
    }
    
    // Check if product exists in truck load
    const productInLoad = truckLoad.products.find(
      p => p.productId.toString() === productId
    );
    
    if (!productInLoad) {
      return res.status(404).json({ msg: 'Product not found in truck load' });
    }
    
    // Create product return
    const productReturn = new ProductReturn({
      truckLoadId,
      productId,
      salesRepId: req.user.id,
      quantity,
      reason,
      date: new Date()
    });
    
    await productReturn.save();
    
    // Update truck load product quantity (add returns back to inventory)
    truckLoad.products = truckLoad.products.map(p => {
      if (p.productId.toString() === productId) {
        return {
          ...p,
          quantity: p.quantity + quantity
        };
      }
      return p;
    });
    
    await truckLoad.save();
    
    // Return populated product return
    const populatedReturn = await ProductReturn.findById(productReturn._id).populate('productId');
    
    return res.json(populatedReturn);
    
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router; 