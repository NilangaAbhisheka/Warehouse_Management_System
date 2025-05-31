import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
  Paper,
  Grid,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import { useCustomer } from '../../context/CustomerContext';
import { useProduct } from '../../context/product/ProductContext';
import { useAuth } from '../../context/auth/AuthContext';
import { createReturn } from '../../services/returnService';
import { toast } from 'react-toastify';

const RETURN_REASONS = [
  { value: 'damaged', label: 'Damaged' },
  { value: 'expired', label: 'Expired' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'other', label: 'Other' },
];

const ReturnForm = () => {
  const navigate = useNavigate();
  const { customers, fetchCustomers } = useCustomer();
  const { products, getProducts } = useProduct();
  const { user } = useAuth();
  
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    customerId: '',
    returnedProducts: [{ productId: '', quantity: 1, reason: '', customReason: '' }]
  });

  const loadData = useCallback(async () => {
    if (loading) return;
    
    try {
      setLoading(true);
      await getProducts(1, 100);
      await fetchCustomers(1, 100);
    } catch (error) {
      toast.error('Error loading data. Please try again.');
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  }, [getProducts, fetchCustomers, loading]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleInputChange = (e, index) => {
    const { name, value } = e.target;
    const updatedProducts = [...formData.returnedProducts];
    
    if (name === 'productId') {
      const selectedProduct = products.find(p => p._id === value);
      updatedProducts[index] = {
        ...updatedProducts[index],
        [name]: value,
        price: selectedProduct?.price || 0
      };
    } else {
      updatedProducts[index] = {
        ...updatedProducts[index],
        [name]: value
      };
    }

    setFormData({
      ...formData,
      returnedProducts: updatedProducts
    });
  };

  const handleCustomerChange = (e) => {
    setFormData({
      ...formData,
      customerId: e.target.value
    });
  };

  const addProduct = () => {
    setFormData({
      ...formData,
      returnedProducts: [
        ...formData.returnedProducts,
        { productId: '', quantity: 1, reason: '', customReason: '' }
      ]
    });
  };

  const removeProduct = (index) => {
    const updatedProducts = formData.returnedProducts.filter((_, i) => i !== index);
    setFormData({
      ...formData,
      returnedProducts: updatedProducts
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.customerId) {
      toast.error('Please select a customer');
      return;
    }

    const hasEmptyFields = formData.returnedProducts.some(
      product => !product.productId || !product.quantity || !product.reason
    );

    if (hasEmptyFields) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      setLoading(true);
      const response = await createReturn(formData);
      toast.success('Return recorded successfully');
      navigate(`/returns/${response._id}`);
    } catch (error) {
      toast.error(error.message || 'Error recording return');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Box sx={{ p: 3 }}>Loading...</Box>;
  }

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h5" gutterBottom>
        Record Return
      </Typography>
      <Box component="form" onSubmit={handleSubmit}>
        <FormControl fullWidth sx={{ mb: 3 }}>
          <InputLabel>Customer</InputLabel>
          <Select
            value={formData.customerId}
            onChange={handleCustomerChange}
            label="Customer"
            required
          >
            {customers.map(customer => (
              <MenuItem key={customer._id} value={customer._id}>
                {customer.shopName || customer.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Product</TableCell>
                <TableCell>Quantity</TableCell>
                <TableCell>Reason</TableCell>
                <TableCell>Custom Reason</TableCell>
                <TableCell>Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {formData.returnedProducts.map((product, index) => (
                <TableRow key={index}>
                  <TableCell>
                    <FormControl fullWidth>
                      <Select
                        name="productId"
                        value={product.productId}
                        onChange={(e) => handleInputChange(e, index)}
                        required
                      >
                        {products.map(p => (
                          <MenuItem key={p._id} value={p._id}>
                            {p.name}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </TableCell>
                  <TableCell>
                    <TextField
                      type="number"
                      name="quantity"
                      value={product.quantity}
                      onChange={(e) => handleInputChange(e, index)}
                      inputProps={{ min: 1 }}
                      required
                      fullWidth
                    />
                  </TableCell>
                  <TableCell>
                    <FormControl fullWidth>
                      <Select
                        name="reason"
                        value={product.reason}
                        onChange={(e) => handleInputChange(e, index)}
                        required
                      >
                        {RETURN_REASONS.map(reason => (
                          <MenuItem key={reason.value} value={reason.value}>
                            {reason.label}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </TableCell>
                  <TableCell>
                    <TextField
                      type="text"
                      name="customReason"
                      value={product.customReason}
                      onChange={(e) => handleInputChange(e, index)}
                      placeholder="Enter custom reason if 'Other'"
                      disabled={product.reason !== 'other'}
                      fullWidth
                    />
                  </TableCell>
                  <TableCell>
                    <IconButton
                      onClick={() => removeProduct(index)}
                      disabled={formData.returnedProducts.length === 1}
                      color="error"
                    >
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        <Box sx={{ mt: 2, mb: 3 }}>
          <Button
            startIcon={<AddIcon />}
            onClick={addProduct}
            variant="outlined"
          >
            Add Product
          </Button>
        </Box>

        <Button
          type="submit"
          variant="contained"
          color="primary"
          disabled={loading}
          fullWidth
        >
          {loading ? 'Recording Return...' : 'Record Return'}
        </Button>
      </Box>
    </Paper>
  );
};

export default ReturnForm; 