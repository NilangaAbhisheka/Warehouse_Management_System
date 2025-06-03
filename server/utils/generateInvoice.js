const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const Customer = require('../models/Customer');
const User = require('../models/User');

// Create uploads directory if it doesn't exist
const createUploadsDirectory = (dirPath) => {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
};

const generateInvoice = async (data) => {
  try {
    const { invoiceNumber, customerId, salesRepId, entries, totalAmount } = data;

    // Get customer and sales rep details
    const customer = await Customer.findById(customerId);
    const salesRep = await User.findById(salesRepId);

    if (!customer || !salesRep) {
      throw new Error('Customer or sales rep not found');
    }

    // Create PDF document
    const doc = new PDFDocument();
    const invoicePath = path.join('uploads', 'invoices', `${invoiceNumber}.pdf`);
    
    // Create uploads directory if it doesn't exist
    createUploadsDirectory(path.dirname(invoicePath));
    
    const writeStream = fs.createWriteStream(invoicePath);

    // Pipe PDF to file
    doc.pipe(writeStream);

    // Add company header
    doc.fontSize(20).text('Sales Invoice', { align: 'center' });
    doc.moveDown();

    // Add invoice details
    doc.fontSize(12);
    doc.text(`Invoice Number: ${invoiceNumber}`);
    doc.text(`Date: ${new Date().toLocaleDateString()}`);
    doc.text(`Time: ${new Date().toLocaleTimeString()}`);
    doc.moveDown();

    // Add customer details
    doc.text('Customer Details:');
    doc.text(`Name: ${customer.shopName || customer.name}`);
    doc.text(`Address: ${customer.address}`);
    doc.text(`Phone: ${customer.phone}`);
    doc.moveDown();

    // Add sales rep details
    doc.text('Sales Representative:');
    doc.text(`Name: ${salesRep.name}`);
    doc.text(`ID: ${salesRep.employeeId}`);
    doc.moveDown();

    // Add items table header
    doc.text('Items:', { underline: true });
    doc.moveDown();

    // Table headers
    const tableTop = doc.y;
    doc.text('Product', 50, tableTop);
    doc.text('Quantity', 250, tableTop);
    doc.text('Unit Price', 350, tableTop);
    doc.text('Total', 450, tableTop);
    doc.moveDown();

    // Add items
    let y = doc.y;
    entries.forEach(entry => {
      if (entry.productId && entry.quantity && entry.totalPrice) {
        doc.text(entry.productId.name || 'Unknown Product', 50, y);
        doc.text(entry.quantity.toString(), 250, y);
        doc.text(`Rs. ${entry.productId.price.toFixed(2)}`, 350, y);
        doc.text(`Rs. ${entry.totalPrice.toFixed(2)}`, 450, y);
        y += 20;
      }
    });

    // Add total
    doc.moveDown();
    doc.text(`Total Amount: Rs. ${totalAmount.toFixed(2)}`, { align: 'right' });

    // Add footer
    doc.moveDown(2);
    doc.fontSize(10).text('Thank you for your business!', { align: 'center' });

    // Finalize PDF
    doc.end();

    return new Promise((resolve, reject) => {
      writeStream.on('finish', () => {
        resolve(invoicePath);
      });
      writeStream.on('error', (err) => {
        reject(err);
      });
    });
  } catch (err) {
    console.error('Error generating invoice:', err);
    throw err;
  }
};

const generateReturnInvoice = async (data) => {
  try {
    const { invoiceNumber, customerId, salesRepId, entries, totalAmount } = data;

    // Get customer and sales rep details
    const customer = await Customer.findById(customerId);
    const salesRep = await User.findById(salesRepId);

    if (!customer || !salesRep) {
      throw new Error('Customer or sales rep not found');
    }

    // Create PDF document
    const doc = new PDFDocument();
    const invoicePath = path.join('uploads', 'returns', `${invoiceNumber}.pdf`);
    
    // Create uploads directory if it doesn't exist
    createUploadsDirectory(path.dirname(invoicePath));
    
    const writeStream = fs.createWriteStream(invoicePath);

    // Pipe PDF to file
    doc.pipe(writeStream);

    // Add company header
    doc.fontSize(20).text('Return Invoice', { align: 'center' });
    doc.moveDown();

    // Add invoice details
    doc.fontSize(12);
    doc.text(`Return Invoice Number: ${invoiceNumber}`);
    doc.text(`Date: ${new Date().toLocaleDateString()}`);
    doc.text(`Time: ${new Date().toLocaleTimeString()}`);
    doc.moveDown();

    // Add customer details
    doc.text('Customer Details:');
    doc.text(`Name: ${customer.shopName || customer.name}`);
    doc.text(`Address: ${customer.address}`);
    doc.text(`Phone: ${customer.phone}`);
    doc.moveDown();

    // Add sales rep details
    doc.text('Sales Representative:');
    doc.text(`Name: ${salesRep.name}`);
    doc.text(`ID: ${salesRep.employeeId}`);
    doc.moveDown();

    // Add items table header
    doc.text('Returned Items:', { underline: true });
    doc.moveDown();

    // Table headers
    const tableTop = doc.y;
    doc.text('Product', 50, tableTop);
    doc.text('Quantity', 250, tableTop);
    doc.text('Reason', 350, tableTop);
    doc.text('Total', 450, tableTop);
    doc.moveDown();

    // Add items
    let y = doc.y;
    entries.forEach(entry => {
      doc.text(entry.product.name, 50, y);
      doc.text(entry.quantity.toString(), 250, y);
      doc.text(entry.reason, 350, y);
      doc.text(`$${entry.totalPrice.toFixed(2)}`, 450, y);
      y += 20;
    });

    // Add total
    doc.moveDown();
    doc.text(`Total Amount: $${totalAmount.toFixed(2)}`, { align: 'right' });

    // Add footer
    doc.moveDown(2);
    doc.fontSize(10).text('This is a computer-generated document. No signature is required.', { align: 'center' });

    // Finalize PDF
    doc.end();

    return new Promise((resolve, reject) => {
      writeStream.on('finish', () => {
        resolve(invoicePath);
      });
      writeStream.on('error', (err) => {
        reject(err);
      });
    });
  } catch (err) {
    console.error('Error generating return invoice:', err);
    throw err;
  }
};

module.exports = {
  generateInvoice,
  generateReturnInvoice
}; 