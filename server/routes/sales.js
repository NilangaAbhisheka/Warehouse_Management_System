const express = require('express');
const router = express.Router();
const { check, validationResult } = require('express-validator');
const { protect, authorize } = require('../middleware/auth');
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const TruckLoad = require('../models/TruckLoad');
const ProductAssignment = require('../models/ProductAssignment');
const Truck = require('../models/Truck');
const Route = require('../models/Route');
const Product = require('../models/Product');
const SalesEntry = require('../models/SalesEntry');
const ProductReturn = require('../models/ProductReturn');
const DailyReport = require('../models/DailyReport');
const Customer = require('../models/Customer');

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
    
    return res.json(truckLoadWithProducts);
    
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
    const totalPrice = product.price * quantity;
    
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
    await productInLoad.save();
    
    // Return populated sales entry
    const populatedEntry = await SalesEntry.findById(salesEntry._id)
      .populate('productId')
      .populate('customerId');
    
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
router.get('/history', protect, authorize('sales_rep'), async (req, res) => {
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

// @route   POST api/sales/generate-invoice
// @desc    Generate invoice for a sale
// @access  Private (Sales Rep only)
router.post('/generate-invoice', [
  protect,
  authorize('sales_rep'),
  [
    check('saleId', 'Sale ID is required').not().isEmpty()
  ]
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  
  const { saleId } = req.body;
  
  try {
    // Get sale details
    const sale = await SalesEntry.findById(saleId)
      .populate('productId')
      .populate('customerId')
      .populate('salesRepId');
    
    if (!sale) {
      return res.status(404).json({ msg: 'Sale not found' });
    }
    
    // Check if sale belongs to this sales rep
    if (sale.salesRepId._id.toString() !== req.user.id) {
      return res.status(401).json({ msg: 'Not authorized to access this sale' });
    }
    
    // Generate invoice number
    const invoiceNumber = `INV-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    
    // Create PDF document
    const doc = new PDFDocument();
    
    // Create uploads directory if it doesn't exist
    const uploadsDir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir);
    }
    
    // Create invoices directory if it doesn't exist
    const invoicesDir = path.join(uploadsDir, 'invoices');
    if (!fs.existsSync(invoicesDir)) {
      fs.mkdirSync(invoicesDir);
    }
    
    // Set up file path
    const filePath = path.join(invoicesDir, `${invoiceNumber}.pdf`);
    
    // Pipe PDF to file
    doc.pipe(fs.createWriteStream(filePath));
    
    // Add content to PDF
    doc.fontSize(20).text('INVOICE', { align: 'center' });
    doc.moveDown();
    
    // Company details
    doc.fontSize(12).text('Your Company Name');
    doc.fontSize(10).text('123 Business Street');
    doc.text('City, State, ZIP');
    doc.text('Phone: (123) 456-7890');
    doc.moveDown();
    
    // Invoice details
    doc.fontSize(12).text(`Invoice Number: ${invoiceNumber}`);
    doc.text(`Date: ${new Date(sale.date).toLocaleDateString()}`);
    doc.moveDown();
    
    // Customer details
    doc.fontSize(12).text('Bill To:');
    doc.fontSize(10).text(sale.customerId.shopName);
    doc.text(sale.customerId.address);
    doc.text(`Phone: ${sale.customerId.contactNumbers[0]}`);
    doc.moveDown();
    
    // Sales rep details
    doc.fontSize(12).text('Sales Representative:');
    doc.fontSize(10).text(sale.salesRepId.name);
    doc.moveDown();
    
    // Product details
    doc.fontSize(12).text('Product Details:');
    doc.fontSize(10).text(`Product: ${sale.productId.name}`);
    doc.text(`Quantity: ${sale.quantity} ${sale.productId.unit}`);
    doc.text(`Price per unit: $${sale.productId.price.toFixed(2)}`);
    doc.text(`Total: $${sale.totalPrice.toFixed(2)}`);
    doc.moveDown();
    
    // Terms and conditions
    doc.fontSize(10).text('Terms and Conditions:');
    doc.fontSize(8).text('Payment is due within 30 days.');
    doc.text('Thank you for your business!');
    
    // Finalize PDF
    doc.end();
    
    // Update sale with invoice details
    sale.invoiceNumber = invoiceNumber;
    sale.invoicePath = filePath;
    await sale.save();
    
    return res.json({
      filePath: `/uploads/invoices/${invoiceNumber}.pdf`
    });
    
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET api/sales/invoice/:id
// @desc    Get invoice for a sale
// @access  Private (Sales Rep only)
router.get('/invoice/:id', protect, authorize('sales_rep'), async (req, res) => {
  try {
    const sale = await SalesEntry.findById(req.params.id)
      .populate('salesRepId');
    
    if (!sale) {
      return res.status(404).json({ msg: 'Sale not found' });
    }
    
    // Check if sale belongs to this sales rep
    if (sale.salesRepId._id.toString() !== req.user.id) {
      return res.status(401).json({ msg: 'Not authorized to access this sale' });
    }
    
    if (!sale.invoicePath) {
      return res.status(404).json({ msg: 'Invoice not found' });
    }
    
    res.sendFile(sale.invoicePath);
    
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router; 