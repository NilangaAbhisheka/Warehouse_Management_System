const InvoiceGroup = require('../models/InvoiceGroup');

/**
 * Generates a unique invoice number with the given prefix
 * @param {string} prefix - The prefix for the invoice number (e.g., 'RET' for returns)
 * @returns {Promise<string>} The generated invoice number
 */
const generateInvoiceNumber = async (prefix) => {
  try {
    // Get the current date in YYYYMMDD format
    const date = new Date();
    const dateStr = date.getFullYear().toString() +
      (date.getMonth() + 1).toString().padStart(2, '0') +
      date.getDate().toString().padStart(2, '0');

    // Find or create an invoice group for today
    let invoiceGroup = await InvoiceGroup.findOne({
      date: {
        $gte: new Date(date.setHours(0, 0, 0, 0)),
        $lt: new Date(date.setHours(23, 59, 59, 999))
      },
      prefix
    });

    if (!invoiceGroup) {
      // Create new invoice group for today
      invoiceGroup = new InvoiceGroup({
        prefix,
        date: new Date(),
        lastNumber: 0
      });
    }

    // Increment the last number
    invoiceGroup.lastNumber += 1;
    await invoiceGroup.save();

    // Generate invoice number in format: PREFIX-YYYYMMDD-XXXXX
    // where XXXXX is a 5-digit sequence number
    const sequenceNumber = invoiceGroup.lastNumber.toString().padStart(5, '0');
    return `${prefix}-${dateStr}-${sequenceNumber}`;
  } catch (error) {
    console.error('Error generating invoice number:', error);
    throw new Error('Failed to generate invoice number');
  }
};

module.exports = {
  generateInvoiceNumber
}; 