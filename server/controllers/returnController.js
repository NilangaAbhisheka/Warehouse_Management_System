const ProductReturn = require('../models/ProductReturn');
const Customer = require('../models/Customer');
const Product = require('../models/Product');
const { generateInvoiceNumber } = require('../utils/invoiceUtils');
const { generateReturnInvoice } = require('../utils/generateInvoice');

// Create a new return entry
exports.createReturn = async (req, res) => {
  try {
    const { truckLoadId, productId, quantity, customerId, reason, customReason } = req.body;
    const salesRepId = req.user._id;

    // Validate customer exists
    const customer = await Customer.findById(customerId);
    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    // Validate product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Generate invoice number
    const invoiceNumber = `RET-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    // Create return entry
    const returnEntry = new ProductReturn({
      truckLoadId,
      productId,
      customerId,
      salesRepId,
      quantity,
      reason,
      customReason,
      invoiceNumber,
      status: 'pending'
    });

    await returnEntry.save();

    // Generate PDF invoice
    try {
      const invoicePath = await generateReturnInvoice({
        invoiceNumber,
        customerId,
        salesRepId,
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
      .populate('salesRepId');

    res.status(201).json(populatedReturn);
  } catch (error) {
    console.error('Error creating return entry:', error);
    res.status(500).json({ 
      message: 'Error creating return entry',
      error: error.message 
    });
  }
};

// Get all returns for a sales rep
exports.getSalesRepReturns = async (req, res) => {
  try {
    const salesRepId = req.user._id;
    const returns = await ProductReturn.find({ salesRepId })
      .populate('customerId', 'name address phone')
      .populate('productId', 'name code price')
      .sort({ createdAt: -1 });

    res.json(returns);
  } catch (error) {
    console.error('Error fetching returns:', error);
    res.status(500).json({ 
      message: 'Error fetching returns',
      error: error.message 
    });
  }
};

// Get return details by ID
exports.getReturnById = async (req, res) => {
  try {
    const returnEntry = await ProductReturn.findById(req.params.id)
      .populate('customerId', 'name address phone')
      .populate('productId', 'name code price')
      .populate('salesRepId', 'name');

    if (!returnEntry) {
      return res.status(404).json({ message: 'Return entry not found' });
    }

    res.json(returnEntry);
  } catch (error) {
    console.error('Error fetching return details:', error);
    res.status(500).json({ 
      message: 'Error fetching return details',
      error: error.message 
    });
  }
};

// Update return status
exports.updateReturnStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const returnEntry = await ProductReturn.findById(req.params.id);

    if (!returnEntry) {
      return res.status(404).json({ message: 'Return entry not found' });
    }

    returnEntry.status = status;
    await returnEntry.save();

    res.json({
      message: 'Return status updated successfully',
      returnEntry
    });
  } catch (error) {
    console.error('Error updating return status:', error);
    res.status(500).json({ 
      message: 'Error updating return status',
      error: error.message 
    });
  }
}; 