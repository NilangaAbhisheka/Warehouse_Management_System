const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const generateInvoice = async (sale, customer) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: 'A4', margin: 50 });
      const invoiceNumber = `INV-${sale._id.toString().slice(-6)}`;
      const fileName = `invoice-${invoiceNumber}.pdf`;
      const filePath = path.join(__dirname, '../public/invoices', fileName);

      // Ensure the invoices directory exists
      const invoicesDir = path.join(__dirname, '../public/invoices');
      if (!fs.existsSync(invoicesDir)) {
        fs.mkdirSync(invoicesDir, { recursive: true });
      }

      // Create write stream
      const stream = fs.createWriteStream(filePath);
      doc.pipe(stream);

      // Add company logo
      // doc.image('path/to/logo.png', 50, 45, { width: 50 });

      // Add company details
      doc.fontSize(20).text('INVOICE', { align: 'right' });
      doc.fontSize(10).text('Your Company Name', { align: 'right' });
      doc.fontSize(10).text('123 Business Street', { align: 'right' });
      doc.fontSize(10).text('City, State, ZIP', { align: 'right' });
      doc.fontSize(10).text('Phone: (123) 456-7890', { align: 'right' });
      doc.moveDown();

      // Add invoice details
      doc.fontSize(10).text(`Invoice Number: ${invoiceNumber}`);
      doc.text(`Date: ${new Date(sale.createdAt).toLocaleDateString()}`);
      doc.moveDown();

      // Add customer details
      doc.fontSize(12).text('Bill To:');
      doc.fontSize(10).text(customer.shopName);
      doc.text(customer.address.street);
      doc.text(`${customer.address.city}, ${customer.address.state} ${customer.address.postalCode}`);
      doc.text(customer.address.country);
      doc.text(`Phone: ${customer.contactNumber1}`);
      if (customer.email) {
        doc.text(`Email: ${customer.email}`);
      }
      doc.moveDown();

      // Add items table
      const tableTop = 300;
      doc.fontSize(10);
      doc.text('Item', 50, tableTop);
      doc.text('Quantity', 300, tableTop);
      doc.text('Price', 400, tableTop);
      doc.text('Total', 500, tableTop);

      let y = tableTop + 20;
      sale.items.forEach((item) => {
        doc.text(item.product.name, 50, y);
        doc.text(item.quantity.toString(), 300, y);
        doc.text(`$${item.price.toFixed(2)}`, 400, y);
        doc.text(`$${(item.quantity * item.price).toFixed(2)}`, 500, y);
        y += 20;
      });

      // Add total
      doc.moveDown(2);
      doc.text(`Subtotal: $${sale.subtotal.toFixed(2)}`, { align: 'right' });
      if (sale.tax) {
        doc.text(`Tax: $${sale.tax.toFixed(2)}`, { align: 'right' });
      }
      doc.fontSize(12).text(`Total: $${sale.total.toFixed(2)}`, { align: 'right' });

      // Add payment terms
      doc.moveDown(2);
      doc.fontSize(10).text('Payment Terms:', 50);
      doc.text(`Due within ${customer.paymentTerms} days`, 50);

      // Add notes
      if (sale.notes) {
        doc.moveDown();
        doc.text('Notes:', 50);
        doc.text(sale.notes, 50);
      }

      // Add footer
      doc.fontSize(8).text(
        'Thank you for your business!',
        50,
        700,
        { align: 'center', width: 500 }
      );

      // Finalize PDF
      doc.end();

      stream.on('finish', () => {
        resolve({
          fileName,
          filePath: `/invoices/${fileName}`
        });
      });

      stream.on('error', (error) => {
        reject(error);
      });
    } catch (error) {
      reject(error);
    }
  });
};

module.exports = generateInvoice; 