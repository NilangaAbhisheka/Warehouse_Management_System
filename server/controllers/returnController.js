const ProductReturn = require('../models/ProductReturn');
const Customer = require('../models/Customer');
const Product = require('../models/Product');
const { generateInvoiceNumber } = require('../utils/invoiceUtils');
const { generateReturnInvoice } = require('../utils/pdfUtils');

// Create a new return entry
exports.createReturn = async (req, res) => {
  try {
    const { customerId, returnedProducts } = req.body;
    const salesRepId = req.user._id; // Assuming user info is attached by auth middleware

    // Validate customer exists
    const customer = await Customer.findById(customerId);
    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    // Validate products exist and are returnable
    for (const product of returnedProducts) {
      const productExists = await Product.findById(product.productId);
      if (!productExists) {
        return res.status(404).json({ 
          message: `Product with ID ${product.productId} not found` 
        });
      }
    }

    // Generate invoice number
    const invoiceNumber = await generateInvoiceNumber('RET');

    // Create return entry
    const returnEntry = new ProductReturn({
      customerId,
      salesRepId,
      returnedProducts,
      invoiceNumber,
      status: 'pending'
    });

    await returnEntry.save();

    // Generate PDF invoice
    const invoicePath = await generateReturnInvoice(returnEntry);
    returnEntry.invoicePath = invoicePath;
    await returnEntry.save();

    res.status(201).json({
      message: 'Return entry created successfully',
      returnEntry
    });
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
      .populate('returnedProducts.productId', 'name code price')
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
      .populate('returnedProducts.productId', 'name code price')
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