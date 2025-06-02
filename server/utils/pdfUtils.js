const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const generateReturnInvoice = async (returnEntry) => {
  const doc = new PDFDocument();
  const fileName = `return-invoice-${returnEntry.invoiceNumber}.pdf`;
  const filePath = path.join(__dirname, '../public/invoices', fileName);

  // Ensure the invoices directory exists
  const invoicesDir = path.join(__dirname, '../public/invoices');
  if (!fs.existsSync(invoicesDir)) {
    fs.mkdirSync(invoicesDir, { recursive: true });
  }

  // Create write stream
  const stream = fs.createWriteStream(filePath);
  doc.pipe(stream);

  // Add watermark
  doc.fillColor('red')
     .fontSize(60)
     .text('RETURN', 50, 50, {
       opacity: 0.1,
       angle: 45
     });

  // Reset color and font
  doc.fillColor('black')
     .fontSize(12);

  // Header
  doc.fontSize(20)
     .text('Return Invoice', { align: 'center' })
     .moveDown();

  // Invoice details
  doc.fontSize(12)
     .text(`Invoice Number: ${returnEntry.invoiceNumber}`)
     .text(`Date: ${new Date(returnEntry.timestamp).toLocaleDateString()}`)
     .moveDown();

  // Customer details
  doc.text('Customer Information')
     .text(`Name: ${returnEntry.customerId.name}`)
     .text(`Address: ${returnEntry.customerId.address}`)
     .text(`Phone: ${returnEntry.customerId.phone}`)
     .moveDown();

  // Sales rep details
  doc.text('Sales Representative')
     .text(`Name: ${returnEntry.salesRepId.name}`)
     .moveDown();

  // Returned products table
  const tableTop = doc.y;
  const tableLeft = 50;
  const columnWidth = 100;

  // Table headers
  doc.text('Product', tableLeft, tableTop)
     .text('Quantity', tableLeft + columnWidth, tableTop)
     .text('Reason', tableLeft + columnWidth * 2, tableTop)
     .moveDown();

  // Table rows
  let y = doc.y;
  returnEntry.returnedProducts.forEach((product) => {
    doc.text(product.productId.name, tableLeft, y)
       .text(product.quantity.toString(), tableLeft + columnWidth, y)
       .text(product.reason, tableLeft + columnWidth * 2, y);
    y += 20;
  });

  // Total items
  doc.moveDown()
     .text(`Total Items Returned: ${returnEntry.totalItems}`, { align: 'right' });

  // Footer
  doc.fontSize(10)
     .text('This is a computer-generated document. No signature is required.', 50, doc.page.height - 50);

  // Finalize PDF
  doc.end();

  return new Promise((resolve, reject) => {
    stream.on('finish', () => {
      resolve(`/invoices/${fileName}`);
    });
    stream.on('error', reject);
  });
};

module.exports = {
  generateReturnInvoice
}; 