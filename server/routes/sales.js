const express = require('express');
const router = express.Router();
const { check, validationResult } = require('express-validator');
const { protect, authorize } = require('../middleware/auth');
const path = require('path');
const generateInvoice = require('../utils/generateInvoice');
const InvoiceGroup = require('../models/InvoiceGroup');

const TruckLoad = require('../models/TruckLoad');
const ProductAssignment = require('../models/ProductAssignment');
const Truck = require('../models/Truck');
const Route = require('../models/Route');
const Product = require('../models/Product');
const SalesEntry = require('../models/SalesEntry');
const ProductReturn = require('../models/ProductReturn');
const DailyReport = require('../models/DailyReport');
const Customer = require('../models/Customer');

// Protect all routes
router.use(protect);

// @route   POST api/sales/record-sale
// @desc    Record a product sale
// @access  Private (Sales Rep only)
router.post('/record-sale', [
  authorize('sales_rep'),
  [
    check('truckLoadId', 'Truck load ID is required').notEmpty(),
    check('productId', 'Product ID is required').notEmpty(),
    check('quantity', 'Quantity must be a positive number').isInt({ min: 1 }),
    check('totalPrice', 'Total price must be a positive number').isFloat({ min: 0.01 })
  ]
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { truckLoadId, productId, quantity, totalPrice, timestamp } = req.body;

  try {
    // Verify truck load exists and belongs to this sales rep
    const truckLoad = await TruckLoad.findById(truckLoadId);
    if (!truckLoad) {
      return res.status(404).json({ msg: 'Truck load not found' });
    }

    if (truckLoad.salesRepId.toString() !== req.user.id) {
      return res.status(403).json({ msg: 'Not authorized to record sales for this truck load' });
    }

    if (truckLoad.status !== 'in-progress') {
      return res.status(400).json({ msg: 'Cannot record sales when truck load is not in progress' });
    }

    // Verify product assignment to this truck load
    const productAssignment = await ProductAssignment.findOne({
      truckLoadId,
      productId
    });

    if (!productAssignment) {
      return res.status(400).json({ msg: 'Product is not assigned to this truck load' });
    }

    // Calculate how many of this product are already sold
    const existingSales = await SalesEntry.find({
      truckLoadId,
      productId
    });

    const totalSold = existingSales.reduce((total, sale) => total + sale.quantity, 0);

    // Check if requested quantity exceeds available quantity
    if (totalSold + quantity > productAssignment.quantity) {
      return res.status(400).json({ 
        msg: `Sale quantity exceeds available quantity. Available: ${productAssignment.quantity - totalSold}`
      });
    }

    // Record the sale
    const sale = new SalesEntry({
      truckLoadId,
      productId,
      salesRepId: req.user.id,
      quantity,
      totalPrice,
      timestamp: timestamp || new Date(),
      date: new Date()
    });

    const savedSale = await sale.save();

    // Update product inventory
    const product = await Product.findById(productId);
    product.quantity -= quantity;
    await product.save();

    return res.status(201).json(savedSale);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET api/sales/today-assignment
// @desc    Get today's truck, route and load assignment for a sales rep
// @access  Private (Sales Rep only)
router.get('/today-assignment', authorize('sales_rep'), async (req, res) => {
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
    });

    if (!truckLoad) {
      return res.json({
        truck,
        route,
        truckLoad: null
      });
    }

    // Get product assignments for this truck load
    const productAssignments = await ProductAssignment.find({
      truckLoadId: truckLoad._id
    }).populate('productId');
    
    // Add product assignments to the truck load object
    const truckLoadWithProducts = {
      ...truckLoad.toObject(),
      products: productAssignments
    };
    
    return res.json({
      truck,
      route,
      truckLoad: truckLoadWithProducts
    });
    
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET api/sales/summary
// @desc    Get sales summary for current day
// @access  Private (Sales Rep only)
router.get('/summary', authorize('sales_rep'), async (req, res) => {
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

    // Get product assignments for this truck load
    const productAssignments = await ProductAssignment.find({
      truckLoadId: truckLoad._id
    });
    
    // Calculate total products out
    const productsOut = productAssignments.reduce((total, product) => total + product.quantity, 0);
    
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
router.post('/start-day', authorize('sales_rep'), async (req, res) => {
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
    // For development: Allow restarting a completed sales day
    truckLoad.status = 'in-progress';
    await truckLoad.save();
    
    // Get product assignments for this truck load
    const productAssignments = await ProductAssignment.find({
      truckLoadId: truckLoad._id
    }).populate('productId');
    
    // Add product assignments to the truck load object
    const truckLoadWithProducts = {
      ...truckLoad.toObject(),
      products: productAssignments
    };
    
    return res.status(200).json({ truckLoad: truckLoadWithProducts });
    
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   POST api/sales/end-day
// @desc    End sales day
// @access  Private (Sales Rep only)
router.post('/end-day', authorize('sales_rep'), async (req, res) => {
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
    await truckLoad.save();
    
    // Get product assignments for this truck load
    const productAssignments = await ProductAssignment.find({
      truckLoadId: truckLoad._id
    }).populate('productId');
    
    // Calculate total products out and remaining
    const productsOut = productAssignments.reduce((total, product) => total + product.quantity, 0);
    const initialTotal = productAssignments.reduce((total, product) => total + product.quantity, 0);
    
    // Get today's sales
    const sales = await SalesEntry.find({
      truckLoadId: truckLoad._id,
      date: {
        $gte: today,
        $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000)
      }
    }).populate('productId');
    
    // Calculate total products sold and revenue
    const productsSold = sales.reduce((total, sale) => total + sale.quantity, 0);
    const totalRevenue = sales.reduce((total, sale) => total + sale.totalPrice, 0);
    
    // Get today's returns
    const returns = await ProductReturn.find({
      truckLoadId: truckLoad._id,
      date: {
        $gte: today,
        $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000)
      }
    }).populate('productId');
    
    // Calculate total products returned
    const productsReturned = returns.reduce((total, returnItem) => total + returnItem.quantity, 0);
    
    // Group sales by product
    const salesByProduct = {};
    sales.forEach(sale => {
      const productId = sale.productId._id.toString();
      if (!salesByProduct[productId]) {
        salesByProduct[productId] = {
          productName: sale.productId.name,
          productCategory: sale.productId.category,
          productUnit: sale.productId.unit,
          quantity: 0,
          revenue: 0
        };
      }
      salesByProduct[productId].quantity += sale.quantity;
      salesByProduct[productId].revenue += sale.totalPrice;
    });
    
    // Group returns by reason
    const returnsByReason = {
      damaged: 0,
      expired: 0,
      excess: 0
    };
    returns.forEach(returnItem => {
      returnsByReason[returnItem.reason] += returnItem.quantity;
    });
    
    // Create or update daily report
    let dailyReport = await DailyReport.findOne({
      truckId: truck._id,
      date: {
        $gte: today,
        $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000)
      }
    });
    
    if (dailyReport) {
      dailyReport.productsOut = initialTotal;
      dailyReport.sold = productsSold;
      dailyReport.returned = productsReturned;
      dailyReport.revenue = totalRevenue;
      await dailyReport.save();
    } else {
      dailyReport = await DailyReport.create({
        truckId: truck._id,
        date: today,
        productsOut: initialTotal,
        sold: productsSold,
        returned: productsReturned,
        revenue: totalRevenue,
        createdBy: req.user.id
      });
    }
    
    // Prepare sales summary
    const salesSummary = {
      date: today,
      route: await Route.findById(truck.routeId),
      truck: truck.truckNumber,
      productsOut: initialTotal,
      productsSold,
      productsReturned,
      productsRemaining: productsOut,
      totalRevenue,
      returnPercentage: initialTotal > 0 ? ((productsReturned / initialTotal) * 100).toFixed(2) : 0,
      salesByProduct: Object.values(salesByProduct),
      returnsByReason
    };
    
    // Add product assignments to the truck load object
    const truckLoadWithProducts = {
      ...truckLoad.toObject(),
      products: productAssignments
    };
    
    return res.json({
      truckLoad: truckLoadWithProducts,
      dailyReport,
      salesSummary
    });
    
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET api/sales/entries/today
// @desc    Get today's sales entries
// @access  Private (Sales Rep only)
router.get('/entries/today', authorize('sales_rep'), async (req, res) => {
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
    
    // Get today's sales entries with populated customer and product data
    const salesEntries = await SalesEntry.find({
      truckLoadId: truckLoad._id,
      salesRepId: req.user.id,
      date: {
        $gte: today,
        $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000)
      }
    })
    .populate('productId')
    .populate('customerId', 'shopName name')
    .sort({ timestamp: -1 });
    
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
  authorize('sales_rep'),
  [
    check('truckLoadId', 'Truck load ID is required').not().isEmpty(),
    check('productId', 'Product ID is required').not().isEmpty(),
    check('quantity', 'Quantity must be a positive number').isInt({ min: 1 }),
    check('customerId', 'Customer ID is required').not().isEmpty()
  ]
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  
  const { truckLoadId, productId, quantity, customerId } = req.body;
  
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
    
    // Check if customer exists
    const customer = await Customer.findById(customerId);
    if (!customer) {
      return res.status(404).json({ msg: 'Customer not found' });
    }
    
    // Check if product exists in truck load
    const productInLoad = await ProductAssignment.findOne({
      truckLoadId: truckLoad._id,
      productId: productId
    });
    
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
    const totalPrice = Math.round((product.price * quantity) * 100) / 100;
    
    const salesEntry = new SalesEntry({
      truckLoadId,
      productId,
      customerId,
      salesRepId: req.user.id,
      quantity,
      totalPrice,
      date: new Date()
    });
    
    await salesEntry.save();
    
    // Update truck load product quantity (in product assignment)
    productInLoad.quantity -= quantity;
    productInLoad.sold += quantity;
    await productInLoad.save();
    
    // Return populated sales entry
    const populatedEntry = await SalesEntry.findById(salesEntry._id)
      .populate('productId')
      .populate('customerId');
    
    return res.status(201).json(populatedEntry);
    
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET api/sales/returns/today
// @desc    Get today's product returns
// @access  Private (Sales Rep only)
router.get('/returns/today', authorize('sales_rep'), async (req, res) => {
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
    const productInLoad = await ProductAssignment.findOne({
      truckLoadId: truckLoad._id,
      productId: productId
    });
    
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
    
    // Update truck load product quantity (in product assignment)
    productInLoad.quantity += quantity;
    await productInLoad.save();
    
    // Return populated product return
    const populatedReturn = await ProductReturn.findById(productReturn._id).populate('productId');
    
    return res.json(populatedReturn);
    
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET api/sales/history
// @desc    Get sales history for a sales rep
// @access  Private (Sales Rep only)
router.get('/history', authorize('sales_rep'), async (req, res) => {
  try {
    // Find truck assigned to this sales rep
    const truck = await Truck.findOne({ salesRepId: req.user.id });
    
    if (!truck) {
      return res.status(404).json({ msg: 'No truck assignment found for this sales rep' });
    }
    
    // Get all truck loads for this truck
    const truckLoads = await TruckLoad.find({
      truckId: truck._id
    }).sort({ date: -1 });
    
    if (truckLoads.length === 0) {
      return res.json([]);
    }
    
    // Get the truckLoad IDs
    const truckLoadIds = truckLoads.map(tl => tl._id);
    
    // Get all sales entries for these truck loads
    const salesEntries = await SalesEntry.find({
      truckLoadId: { $in: truckLoadIds },
      salesRepId: req.user.id
    }).populate('productId').sort({ date: -1 });
    
    // Group sales by date
    const salesByDate = {};
    
    salesEntries.forEach(sale => {
      const date = new Date(sale.date).toISOString().split('T')[0];
      
      if (!salesByDate[date]) {
        salesByDate[date] = {
          date,
          entries: [],
          totalSales: 0,
          totalQuantity: 0
        };
      }
      
      salesByDate[date].entries.push(sale);
      salesByDate[date].totalSales += sale.totalPrice;
      salesByDate[date].totalQuantity += sale.quantity;
    });
    
    // Convert to array
    const salesHistory = Object.values(salesByDate);
    
    return res.json(salesHistory);
    
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET api/sales/invoice/:invoiceNumber
// @desc    Get invoice for a sale
// @access  Private (Sales Rep, Manager, Owner)
router.get('/invoice/:invoiceNumber', authorize('sales_rep', 'manager', 'owner'), async (req, res) => {
  try {
    const { invoiceNumber } = req.params;
    
    // Find the invoice group
    const invoiceGroup = await InvoiceGroup.findOne({ invoiceNumber })
      .populate('customerId')
      .populate('salesRepId');
    
    if (!invoiceGroup) {
      return res.status(404).json({ msg: 'Invoice not found' });
    }
    
    // Check if user is authorized to access this invoice
    // Managers and owners can access all invoices
    // Sales reps can only access their own invoices
    if (req.user.role === 'sales_rep' && invoiceGroup.salesRepId._id.toString() !== req.user.id) {
      return res.status(401).json({ msg: 'Not authorized to access this invoice' });
    }
    
    // If invoice already exists, serve it
    if (invoiceGroup.invoicePath) {
      return res.sendFile(path.join(__dirname, '..', invoiceGroup.invoicePath));
    }
    
    // Get sales entries for this invoice
    const entries = await SalesEntry.find({
      invoiceGroup: invoiceGroup._id
    })
    .populate('productId')
    .populate('customerId')
    .sort({ timestamp: -1 });
    
    // Generate new invoice
    const invoicePath = await generateInvoice({
      invoiceNumber,
      customerId: invoiceGroup.customerId._id,
      salesRepId: invoiceGroup.salesRepId._id,
      entries,
      totalAmount: invoiceGroup.totalAmount
    });
    
    // Update invoice group with invoice path
    invoiceGroup.invoicePath = invoicePath;
    await invoiceGroup.save();
    
    // Serve the generated invoice
    res.sendFile(path.join(__dirname, '..', invoicePath));
    
  } catch (err) {
    console.error('Error serving invoice:', err);
    res.status(500).json({ msg: 'Error serving invoice' });
  }
});

// @route   POST api/sales/entries/bulk
// @desc    Create multiple sales entries for a single customer
// @access  Private (Sales Rep only)
router.post('/entries/bulk', [
  authorize('sales_rep'),
  [
    check('customerId', 'Customer ID is required').not().isEmpty(),
    check('entries', 'Sales entries are required').isArray({ min: 1 }),
    check('entries.*.productId', 'Product ID is required').not().isEmpty(),
    check('entries.*.quantity', 'Quantity must be a positive number').isInt({ min: 1 })
  ]
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    console.error('Validation errors:', errors.array());
    return res.status(400).json({ errors: errors.array() });
  }

  const { customerId, entries } = req.body;
  console.log('Received bulk sales request:', { customerId, entries });

  try {
    // Get today's truck load
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const truck = await Truck.findOne({ salesRepId: req.user.id });
    if (!truck) {
      throw new Error('No truck assignment found for this sales rep');
    }

    // First get the truck load
    const truckLoad = await TruckLoad.findOne({
      truckId: truck._id,
      date: {
        $gte: today,
        $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000)
      }
    });

    if (!truckLoad) {
      throw new Error('No active truck load found for today');
    }

    // Then get the product assignments with populated products
    const productAssignments = await ProductAssignment.find({
      truckLoadId: truckLoad._id
    }).populate({
      path: 'productId',
      model: 'Product'
    });

    // Log the truck load structure
    console.log('Truck load structure:', {
      id: truckLoad._id,
      products: productAssignments.map(p => ({
        id: p.productId._id.toString(),
        name: p.productId.name,
        quantity: p.quantity
      }))
    });

    // Create a map of product IDs to their assignments for faster lookup
    const productMap = new Map();
    productAssignments.forEach(p => {
      if (p.productId && p.productId._id) {
        const productId = p.productId._id.toString();
        console.log('Adding product to map:', {
          id: productId,
          name: p.productId.name,
          quantity: p.quantity
        });
        productMap.set(productId, p);
      }
    });

    console.log('Product map keys:', Array.from(productMap.keys()));

    // Validate all products and quantities
    const productValidations = await Promise.all(entries.map(async (entry) => {
      const productId = entry.productId.toString();
      console.log('Validating product:', {
        requestedId: productId,
        requestedQuantity: entry.quantity,
        availableProducts: Array.from(productMap.keys())
      });
      
      const productInLoad = productMap.get(productId);

      console.log('Found product in load:', productInLoad ? {
        id: productInLoad.productId._id.toString(),
        name: productInLoad.productId.name,
        quantity: productInLoad.quantity
      } : 'Not found');

      if (!productInLoad) {
        throw new Error(`Product ${productId} not found in truck load. Available products: ${Array.from(productMap.keys()).join(', ')}`);
      }

      if (productInLoad.quantity < entry.quantity) {
        throw new Error(`Not enough inventory for product ${productId}. Only ${productInLoad.quantity} available.`);
      }

      return {
        product: productInLoad.productId,
        productInLoad,
        quantity: entry.quantity,
        totalPrice: productInLoad.productId.price * entry.quantity
      };
    }));

    // Generate invoice number
    const invoiceNumber = `INV-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    // Create invoice group
    const totalAmount = productValidations.reduce((sum, item) => sum + item.totalPrice, 0);
    const invoiceGroup = new InvoiceGroup({
      customerId,
      salesRepId: req.user.id,
      truckLoadId: truckLoad._id,
      invoiceNumber,
      totalAmount,
      status: 'pending'
    });

    await invoiceGroup.save();

    // Create sales entries
    await Promise.all(productValidations.map(async (item) => {
      const salesEntry = new SalesEntry({
        truckLoadId: truckLoad._id,
        productId: item.product._id,
        customerId,
        salesRepId: req.user.id,
        quantity: item.quantity,
        totalPrice: item.totalPrice,
        invoiceId: invoiceNumber,
        invoiceGroup: invoiceGroup._id,
        date: new Date()
      });

      // Update truck load product quantity
      item.productInLoad.quantity -= item.quantity;
      await item.productInLoad.save();

      return salesEntry.save();
    }));

    // Get populated sales entries for invoice generation
    const populatedEntries = await SalesEntry.find({
      invoiceGroup: invoiceGroup._id
    })
    .populate('productId')
    .populate('customerId')
    .sort({ timestamp: -1 });

    try {
      // Generate invoice PDF
      const invoicePath = await generateInvoice({
        invoiceNumber,
        customerId,
        salesRepId: req.user.id,
        entries: populatedEntries,
        totalAmount
      });

      // Update invoice group with PDF path
      invoiceGroup.invoicePath = invoicePath;
      invoiceGroup.status = 'completed';
      await invoiceGroup.save();

      console.log('Successfully processed bulk sales:', {
        invoiceGroup: invoiceGroup._id,
        entriesCount: populatedEntries.length
      });

      return res.json({
        invoiceGroup,
        entries: populatedEntries
      });
    } catch (invoiceError) {
      console.error('Error generating invoice:', invoiceError);
      // Even if invoice generation fails, return the sales entries
      return res.json({
        invoiceGroup,
        entries: populatedEntries,
        invoiceError: 'Failed to generate invoice PDF'
      });
    }

  } catch (err) {
    console.error('Bulk sales error:', err);
    res.status(500).json({ msg: err.message });
  }
});

// @route   GET api/orders/recent
// @desc    Get recent orders for the dashboard
// @access  Private (warehouse_manager, admin)
router.get('/recent', authorize('warehouse_manager', 'admin'), async (req, res) => {
  try {
    // Get recent sales entries with populated data
    const recentOrders = await SalesEntry.find()
      .populate({
        path: 'customerId',
        model: 'Customer',
        select: 'shopName'
      })
      .populate('productId', 'name price')
      .populate('salesRepId', 'name')
      .sort({ createdAt: -1 })
      .limit(50);

    // Group orders by invoice group
    const orderMap = new Map();
    recentOrders.forEach(order => {
      // Use invoiceGroup as the key, or if not available, use invoiceId
      const key = order.invoiceGroup || order.invoiceId;
      if (!key) return; // Skip if no invoice group or ID

      // Create a unique key by combining invoice ID and timestamp
      const uniqueKey = `${key.toString()}-${order.createdAt.getTime()}`;

      if (!orderMap.has(uniqueKey)) {
        orderMap.set(uniqueKey, {
          _id: uniqueKey,
          orderNumber: order.invoiceNumber || `INV-${key.toString().slice(-6)}`,
          customer: {
            name: order.customerId && order.customerId.shopName ? order.customerId.shopName : 'Unknown Customer'
          },
          createdAt: order.createdAt,
          total: 0,
          products: []
        });
      }
      const orderGroup = orderMap.get(uniqueKey);
      orderGroup.total += order.totalPrice;
      orderGroup.products.push({
        name: order.productId ? order.productId.name : 'Unknown Product',
        quantity: order.quantity,
        price: order.totalPrice
      });
    });

    // Convert map to array and sort by date
    const formattedOrders = Array.from(orderMap.values())
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5);

    // Log the response for debugging
    console.log('Formatted orders:', JSON.stringify(formattedOrders, null, 2));

    res.json(formattedOrders);
  } catch (err) {
    console.error('Error fetching recent orders:', err);
    res.status(500).json({ message: 'Server Error' });
  }
});

module.exports = router; 