const express = require('express');
const router = express.Router();
const { check, validationResult } = require('express-validator');
const { protect, authorize } = require('../middleware/auth');
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const returnController = require('../controllers/returnController');
const { generateReturnInvoice } = require('../utils/generateInvoice');

const TruckLoad = require('../models/TruckLoad');
const Truck = require('../models/Truck');
const ProductReturn = require('../models/ProductReturn');
const Customer = require('../models/Customer');
const Product = require('../models/Product');

// All routes require authentication
router.use(protect);

// @route   GET api/returns/today
// @desc    Get today's returns
// @access  Private (Sales Rep only)
router.get('/today', authorize('sales_rep'), async (req, res) => {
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
    
    // Get today's returns with populated fields
    const returns = await ProductReturn.find({
      truckLoadId: truckLoad._id,
      salesRepId: req.user.id,
      date: {
        $gte: today,
        $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000)
      }
    })
    .populate('productId', 'name unit price')
    .populate('customerId', 'shopName name address phone')
    .sort({ createdAt: -1 });
    
    return res.json(returns);
    
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   POST api/returns
// @desc    Create a new return (single or bulk)
// @access  Private (Sales Rep only)
router.post('/', [
  authorize('sales_rep'),
  [
    check('truckLoadId', 'Truck load ID is required').not().isEmpty(),
    check('customerId', 'Customer ID is required').not().isEmpty(),
    check('returnedProducts', 'Returned products are required').isArray({ min: 1 }),
    check('returnedProducts.*.productId', 'Product ID is required').not().isEmpty(),
    check('returnedProducts.*.quantity', 'Quantity must be a positive number').isInt({ min: 1 }),
    check('returnedProducts.*.reason', 'Valid reason is required').isIn(['damaged', 'expired', 'rejected', 'other']),
    check('returnedProducts.*.customReason')
      .if((value, { req }) => req.body.returnedProducts.some(p => p.reason === 'other'))
      .notEmpty()
      .withMessage('Custom reason is required when reason is "other"')
  ]
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  
  const { truckLoadId, customerId, returnedProducts } = req.body;
  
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

    // Generate a single invoice number for all returns
    const invoiceNumber = `RET-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    
    // Create return entries for each product
    const returnEntries = [];
    const productEntries = [];

    for (const item of returnedProducts) {
      const { productId, quantity, reason, customReason } = item;

      // Get product details
      const product = await Product.findById(productId);
      if (!product) {
        return res.status(404).json({ msg: `Product ${productId} not found` });
      }

      // Create return entry
      const returnEntry = new ProductReturn({
        truckLoadId,
        productId,
        customerId,
        salesRepId: req.user.id,
        quantity,
        reason,
        customReason,
        invoiceNumber, // Use the same invoice number for all returns in this batch
        status: 'processed',
        date: new Date()
      });

      await returnEntry.save();
      returnEntries.push(returnEntry);

      // Add to product entries for invoice
      productEntries.push({
        product,
        quantity,
        unit: product.unit,
        price: product.price,
        totalPrice: product.price * quantity,
        reason: customReason || reason
      });
    }

    // Generate a single invoice for all returns
    try {
      const invoicePath = await generateReturnInvoice({
        invoiceNumber,
        customerId,
        salesRepId: req.user.id,
        entries: productEntries,
        totalAmount: productEntries.reduce((sum, entry) => sum + entry.totalPrice, 0)
      });

      // Update all return entries with the invoice path
      await ProductReturn.updateMany(
        { invoiceNumber },
        { $set: { invoicePath } }
      );

      // Return the populated returns with invoice details
      const populatedReturns = await ProductReturn.find({ invoiceNumber })
        .populate('customerId', 'shopName name address phone')
        .populate('productId', 'name unit price')
        .populate('salesRepId', '_id');

      res.json({
        returns: populatedReturns,
        invoicePath,
        invoiceNumber
      });
    } catch (error) {
      console.error('Error generating invoice:', error);
      // Still return the return entries even if invoice generation fails
      res.json({
        returns: await ProductReturn.find({ invoiceNumber })
          .populate('customerId', 'shopName name address phone')
          .populate('productId', 'name unit price')
          .populate('salesRepId', '_id'),
        error: 'Invoice generation failed'
      });
    }
  } catch (err) {
    console.error('Error creating return:', err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// @route   POST api/returns/generate-return-note
// @desc    Generate return note for a return
// @access  Private (Sales Rep only)
router.post('/generate-return-note', [
  authorize('sales_rep'),
  [
    check('returnId', 'Return ID is required').not().isEmpty()
  ]
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  
  const { returnId } = req.body;
  
  try {
    // Get return details
    const returnItem = await ProductReturn.findById(returnId)
      .populate('productId')
      .populate('customerId')
      .populate('salesRepId');
    
    if (!returnItem) {
      return res.status(404).json({ msg: 'Return not found' });
    }
    
    // Check if return belongs to this sales rep
    if (returnItem.salesRepId._id.toString() !== req.user.id) {
      return res.status(401).json({ msg: 'Not authorized to access this return' });
    }
    
    // Generate return note number
    const returnNoteNumber = `RN-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    
    // Create PDF document
    const doc = new PDFDocument();
    
    // Create uploads directory if it doesn't exist
    const uploadsDir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir);
    }
    
    // Create return notes directory if it doesn't exist
    const returnNotesDir = path.join(uploadsDir, 'return-notes');
    if (!fs.existsSync(returnNotesDir)) {
      fs.mkdirSync(returnNotesDir);
    }
    
    // Set up file path
    const filePath = path.join(returnNotesDir, `${returnNoteNumber}.pdf`);
    
    // Pipe PDF to file
    doc.pipe(fs.createWriteStream(filePath));
    
    // Add content to PDF
    doc.fontSize(20).text('RETURN NOTE', { align: 'center' });
    doc.moveDown();
    
    // Company details
    doc.fontSize(12).text('Your Company Name');
    doc.fontSize(10).text('123 Business Street');
    doc.text('City, State, ZIP');
    doc.text('Phone: (123) 456-7890');
    doc.moveDown();
    
    // Return note details
    doc.fontSize(12).text(`Return Note Number: ${returnNoteNumber}`);
    doc.text(`Date: ${new Date(returnItem.date).toLocaleDateString()}`);
    doc.moveDown();
    
    // Customer details
    doc.fontSize(12).text('Customer Details:');
    doc.fontSize(10).text(returnItem.customerId.shopName);
    doc.text(returnItem.customerId.address);
    doc.text(`Phone: ${returnItem.customerId.contactNumbers[0]}`);
    doc.moveDown();
    
    // Sales rep details
    doc.fontSize(12).text('Sales Representative:');
    doc.fontSize(10).text(returnItem.salesRepId.name);
    doc.moveDown();
    
    // Product details
    doc.fontSize(12).text('Product Details:');
    doc.fontSize(10).text(`Product: ${returnItem.productId.name}`);
    doc.text(`Quantity: ${returnItem.quantity} ${returnItem.productId.unit}`);
    doc.moveDown();
    
    // Terms and conditions
    doc.fontSize(10).text('Terms and Conditions:');
    doc.fontSize(8).text('This return note must be presented for any refund or exchange.');
    doc.text('Thank you for your business!');
    
    // Finalize PDF
    doc.end();
    
    // Update return with return note details
    returnItem.returnNoteNumber = returnNoteNumber;
    returnItem.returnNotePath = filePath;
    await returnItem.save();
    
    return res.json({
      filePath: `/uploads/return-notes/${returnNoteNumber}.pdf`
    });
    
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET api/returns/return-note/:id
// @desc    Get return note for a return
// @access  Private (Sales Rep only)
router.get('/return-note/:id', authorize('sales_rep'), async (req, res) => {
  try {
    const returnItem = await ProductReturn.findById(req.params.id)
      .populate('salesRepId');
    
    if (!returnItem) {
      return res.status(404).json({ msg: 'Return not found' });
    }
    
    // Check if return belongs to this sales rep
    if (returnItem.salesRepId._id.toString() !== req.user.id) {
      return res.status(401).json({ msg: 'Not authorized to access this return' });
    }
    
    if (!returnItem.returnNotePath) {
      return res.status(404).json({ msg: 'Return note not found' });
    }
    
    res.sendFile(returnItem.returnNotePath);
    
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// Create a new return entry
router.post('/entries', [
  authorize('sales_rep'),
  [
    check('truckLoadId', 'Truck load ID is required').not().isEmpty(),
    check('productId', 'Product ID is required').not().isEmpty(),
    check('customerId', 'Customer ID is required').not().isEmpty(),
    check('quantity', 'Quantity must be a positive number').isInt({ min: 1 }),
    check('reason', 'Valid reason is required').isIn(['damaged', 'expired', 'rejected', 'other']),
    check('customReason')
      .if((value, { req }) => req.body.reason === 'other')
      .notEmpty()
      .withMessage('Custom reason is required when reason is "other"')
  ]
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { truckLoadId, productId, customerId, quantity, reason, customReason } = req.body;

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

    // Check if product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ msg: 'Product not found' });
    }

    // Generate invoice number
    const invoiceNumber = `RET-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    // Create return entry
    const returnEntry = new ProductReturn({
      truckLoadId,
      productId,
      customerId,
      salesRepId: req.user.id,
      quantity,
      reason,
      customReason,
      invoiceNumber,
      status: 'pending',
      date: new Date()
    });

    await returnEntry.save();

    // Generate PDF invoice
    try {
      const invoicePath = await generateReturnInvoice({
        invoiceNumber,
        customerId,
        salesRepId: req.user.id,
        entries: [{
          product,
          quantity,
          reason: customReason || reason,
          totalPrice: product.price * quantity
        }],
        totalAmount: product.price * quantity
      });

      returnEntry.invoicePath = invoicePath;
      await returnEntry.save();
    } catch (invoiceError) {
      console.error('Error generating return invoice:', invoiceError);
      // Continue even if invoice generation fails
    }

    // Return populated return entry
    const populatedReturn = await ProductReturn.findById(returnEntry._id)
      .populate('customerId')
      .populate('productId')
      .populate('salesRepId', '_id');

    // Transform the response to match test expectations
    const response = populatedReturn.toObject();
    response.salesRepId = response.salesRepId._id.toString();

    res.status(201).json(response);
  } catch (error) {
    console.error('Error creating return entry:', error);
    res.status(500).json({ 
      message: 'Error creating return entry',
      error: error.message 
    });
  }
});

// Get all returns for the logged-in sales rep
router.get('/sales-rep', authorize('sales_rep'), returnController.getSalesRepReturns);

// Get return details by ID
router.get('/:id', authorize('sales_rep'), returnController.getReturnById);

// Update return status
router.patch('/:id/status', authorize('sales_rep'), returnController.updateReturnStatus);

// @route   GET api/returns/invoice/:invoiceNumber
// @desc    Get return invoice
// @access  Private (Sales Rep, Manager, Owner)
router.get('/invoice/:invoiceNumber', authorize('sales_rep', 'manager', 'owner'), async (req, res) => {
  try {
    const { invoiceNumber } = req.params;
    
    // Find all returns with this invoice number
    const returns = await ProductReturn.find({ invoiceNumber })
      .populate('customerId')
      .populate('salesRepId')
      .populate('productId');
    
    if (!returns.length) {
      return res.status(404).json({ msg: 'Returns not found' });
    }
    
    // Check if user is authorized to access these returns
    if (req.user.role === 'sales_rep' && returns[0].salesRepId._id.toString() !== req.user.id) {
      return res.status(401).json({ msg: 'Not authorized to access these returns' });
    }
    
    // If invoice already exists, serve it
    if (returns[0].invoicePath) {
      return res.sendFile(path.join(__dirname, '..', returns[0].invoicePath));
    }
    
    // If invoice doesn't exist, generate it
    const productEntries = returns.map(returnItem => ({
      product: returnItem.productId,
      quantity: returnItem.quantity,
      unit: returnItem.productId.unit,
      price: returnItem.productId.price,
      totalPrice: returnItem.quantity * returnItem.productId.price
    }));

    const invoicePath = await generateReturnInvoice({
      invoiceNumber,
      customerId: returns[0].customerId._id,
      salesRepId: returns[0].salesRepId._id,
      entries: productEntries,
      totalAmount: productEntries.reduce((sum, entry) => sum + entry.totalPrice, 0)
    });
    
    // Update all returns with invoice path
    await ProductReturn.updateMany(
      { invoiceNumber },
      { $set: { invoicePath } }
    );
    
    // Serve the generated invoice
    res.sendFile(path.join(__dirname, '..', invoicePath));
    
  } catch (err) {
    console.error('Error serving return invoice:', err);
    res.status(500).json({ msg: 'Error serving return invoice' });
  }
});

module.exports = router; 