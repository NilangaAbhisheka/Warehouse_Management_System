import api from '../utils/axios';
import axios from 'axios';

export const downloadInvoice = async (invoiceNumber) => {
  try {
    const response = await api.get(`/api/sales/invoice/${invoiceNumber}`, {
      responseType: 'blob'
    });
    
    // Create a blob from the PDF data
    const blob = new Blob([response.data], { type: 'application/pdf' });
    const url = window.URL.createObjectURL(blob);
    
    // Create a temporary link element
    const link = document.createElement('a');
    link.href = url;
    link.download = `invoice-${invoiceNumber}.pdf`;
    
    // Append to body, click, and remove
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Clean up the URL object
    window.URL.revokeObjectURL(url);
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const downloadReturnInvoice = async (invoiceNumber) => {
  try {
    const response = await axios.get(`/api/returns/invoice/${invoiceNumber}`, {
      responseType: 'blob'
    });

    // Create a blob from the PDF data
    const blob = new Blob([response.data], { type: 'application/pdf' });
    const url = window.URL.createObjectURL(blob);

    // Create a temporary link element
    const link = document.createElement('a');
    link.href = url;
    link.download = `return-invoice-${invoiceNumber}.pdf`;

    // Append to body, click, and remove
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Clean up the URL object
    window.URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Error downloading return invoice:', error);
    throw error;
  }
}; 