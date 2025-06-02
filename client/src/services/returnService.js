import axios from 'axios';

// Create axios instance with default config
const api = axios.create({
  baseURL: 'http://localhost:5000',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add request interceptor to include auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const createReturn = async (returnData) => {
  try {
    const response = await api.post('/api/returns', returnData);
    
    // If we have an invoice number, automatically download the invoice
    if (response.data.invoiceNumber) {
      try {
        const invoiceResponse = await api.get(`/api/returns/invoice/${response.data.invoiceNumber}`, {
          responseType: 'blob'
        });
        
        // Create a blob from the PDF data
        const blob = new Blob([invoiceResponse.data], { type: 'application/pdf' });
        const url = window.URL.createObjectURL(blob);
        
        // Create a temporary link element
        const link = document.createElement('a');
        link.href = url;
        link.download = `return-invoice-${response.data.invoiceNumber}.pdf`;
        
        // Append to body, click, and remove
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        // Clean up the URL object
        window.URL.revokeObjectURL(url);
      } catch (error) {
        console.error('Error downloading invoice:', error);
        // Don't throw the error, just log it since the return was successful
      }
    }
    
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const getReturns = async (page = 1, limit = 10) => {
  try {
    const response = await api.get(`/api/returns?page=${page}&limit=${limit}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const getReturnById = async (id) => {
  try {
    const response = await api.get(`/api/returns/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const getReturnInvoice = async (id) => {
  try {
    const response = await api.get(`/api/returns/${id}/invoice`, {
      responseType: 'blob'
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const downloadReturnNote = async (returnId) => {
  try {
    // First get the return details to get the invoice number
    const returnDetails = await getReturnById(returnId);
    if (!returnDetails.invoiceNumber) {
      throw new Error('No invoice number found for this return');
    }

    // Then download the invoice using the invoice number
    const response = await api.get(`/api/returns/invoice/${returnDetails.invoiceNumber}`, {
      responseType: 'blob'
    });
    
    // Create a blob from the PDF data
    const blob = new Blob([response.data], { type: 'application/pdf' });
    const url = window.URL.createObjectURL(blob);
    
    // Create a temporary link element
    const link = document.createElement('a');
    link.href = url;
    link.download = `return-invoice-${returnDetails.invoiceNumber}.pdf`;
    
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