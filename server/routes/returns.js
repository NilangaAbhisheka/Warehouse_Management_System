const express = require('express');
const router = express.Router();
const { check, validationResult } = require('express-validator');
const { protect, authorize } = require('../middleware/auth');
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const returnController = require('../controllers/returnController');

const TruckLoad = require('../models/TruckLoad');
const ProductAssignment = require('../models/ProductAssignment');
const Truck = require('../models/Truck');
const ProductReturn = require('../models/ProductReturn');
const Customer = require('../models/Customer');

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
    
    // Get today's returns
    const returns = await ProductReturn.find({
      truckLoadId: truckLoad._id,
      salesRepId: req.user.id,
      date: {
        $gte: today,
        $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000)
      }
    })
    .populate('productId')
    .populate('customerId')
    .sort({ createdAt: -1 });
    
    return res.json(returns);
    
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   POST api/returns
// @desc    Create a new return
// @access  Private (Sales Rep only)
router.post('/', [
  authorize('sales_rep'),
  [
    check('truckLoadId', 'Truck load ID is required').not().isEmpty(),
    check('productId', 'Product ID is required').not().isEmpty(),
    check('quantity', 'Quantity must be a positive number').isInt({ min: 1 }),
    check('customerId', 'Customer ID is required').not().isEmpty(),
    check('reason', 'Valid reason is required').isIn(['damaged', 'expired', 'rejected', 'other'])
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
    }).populate('productId');
    
    if (!productInLoad) {
      return res.status(404).json({ msg: 'Product not found in truck load' });
    }

    // Generate a unique invoice number
    const timestamp = Date.now();
    const randomNum = Math.floor(Math.random() * 1000);
    const invoiceNumber = `RET-${timestamp}-${randomNum}`;
    
    // Create return with the correct schema structure
    const productReturn = new ProductReturn({
      customerId,
      salesRepId: req.user.id,
      returnedProducts: [{
        productId,
        quantity,
        reason: req.body.reason,
        customReason: req.body.customReason
      }],
      invoiceNumber,
      status: 'pending',
      totalItems: quantity
    });
    
    await productReturn.save();
    
    // Update truck load product quantity (in product assignment)
    productInLoad.returned += quantity;
    await productInLoad.save();
    
    // Return populated return
    const populatedReturn = await ProductReturn.findById(productReturn._id)
      .populate('customerId')
      .populate('returnedProducts.productId');
    
    return res.status(201).json(populatedReturn);
    
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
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
router.post('/entries', authorize('sales_rep'), returnController.createReturn);

// Get all returns for the logged-in sales rep
router.get('/sales-rep', authorize('sales_rep'), returnController.getSalesRepReturns);

// Get return details by ID
router.get('/:id', authorize('sales_rep'), returnController.getReturnById);

// Update return status
router.patch('/:id/status', authorize('sales_rep'), returnController.updateReturnStatus);

module.exports = router; 