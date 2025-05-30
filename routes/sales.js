// @route   POST api/sales/record-sale
// @desc    Record a product sale
// @access  Private (Sales Rep only)
router.post('/record-sale', [
  protect, 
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

// @route   POST api/sales/return-products
// @desc    Record product returns
// @access  Private (Sales Rep only)
router.post('/return-products', [
  protect,
  authorize('sales_rep'),
  [
    check('truckLoadId', 'Truck load ID is required').notEmpty(),
    check('productId', 'Product ID is required').notEmpty(),
    check('quantity', 'Quantity must be a positive number').isInt({ min: 1 }),
    check('reason', 'Valid reason is required').isIn(['damaged', 'expired', 'excess'])
  ]
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { truckLoadId, productId, quantity, reason, timestamp } = req.body;

  try {
    // Verify truck load exists and belongs to this sales rep
    const truckLoad = await TruckLoad.findById(truckLoadId);
    if (!truckLoad) {
      return res.status(404).json({ msg: 'Truck load not found' });
    }

    if (truckLoad.salesRepId.toString() !== req.user.id) {
      return res.status(403).json({ msg: 'Not authorized to record returns for this truck load' });
    }

    if (truckLoad.status !== 'in-progress') {
      return res.status(400).json({ msg: 'Cannot record returns when truck load is not in progress' });
    }

    // Verify product assignment to this truck load
    const productAssignment = await ProductAssignment.findOne({
      truckLoadId,
      productId
    });

    if (!productAssignment) {
      return res.status(400).json({ msg: 'Product is not assigned to this truck load' });
    }

    // Record the return
    const productReturn = new ProductReturn({
      truckLoadId,
      productId,
      salesRepId: req.user.id,
      quantity,
      reason,
      timestamp: timestamp || new Date(),
      date: new Date()
    });

    const savedReturn = await productReturn.save();
    return res.status(201).json(savedReturn);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router; 