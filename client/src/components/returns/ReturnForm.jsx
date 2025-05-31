import React, { useState, useEffect } from 'react';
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
  
  const [formData, setFormData] = useState({
    customerId: '',
    returnedProducts: [],
  });

  const [errors, setErrors] = useState({});

  // Fetch customers and products when component mounts
  useEffect(() => {
    const loadData = async () => {
      try {
        await Promise.all([
          fetchCustomers(1, 100), // Fetch first 100 customers
          getProducts(1, 100)     // Fetch first 100 products
        ]);
      } catch (error) {
        console.error('Error loading data:', error);
        toast.error('Failed to load data');
      }
    };
    loadData();
  }, [fetchCustomers, getProducts]);

  const handleCustomerChange = (event) => {
    setFormData({
      ...formData,
      customerId: event.target.value,
    });
  };

  const addProduct = () => {
    setFormData({
      ...formData,
      returnedProducts: [
        ...formData.returnedProducts,
        { productId: '', quantity: 1, reason: '', customReason: '' },
      ],
    });
  };

  const removeProduct = (index) => {
    const updatedProducts = formData.returnedProducts.filter((_, i) => i !== index);
    setFormData({
      ...formData,
      returnedProducts: updatedProducts,
    });
  };

  const handleProductChange = (index, field, value) => {
    const updatedProducts = [...formData.returnedProducts];
    updatedProducts[index] = {
      ...updatedProducts[index],
      [field]: value,
      // Clear customReason if reason is not 'other'
      ...(field === 'reason' && value !== 'other' && { customReason: '' }),
    };
    setFormData({
      ...formData,
      returnedProducts: updatedProducts,
    });
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.customerId) {
      newErrors.customerId = 'Please select a customer';
    }

    if (formData.returnedProducts.length === 0) {
      newErrors.returnedProducts = 'Please add at least one product';
    }

    formData.returnedProducts.forEach((product, index) => {
      if (!product.productId) {
        newErrors[`product_${index}`] = 'Please select a product';
      }
      if (!product.quantity || product.quantity < 1) {
        newErrors[`quantity_${index}`] = 'Please enter a valid quantity';
      }
      if (!product.reason) {
        newErrors[`reason_${index}`] = 'Please select a reason';
      }
      if (product.reason === 'other' && !product.customReason) {
        newErrors[`customReason_${index}`] = 'Please provide a custom reason';
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    
    if (!validateForm()) {
      toast.error('Please fill in all required fields correctly');
      return;
    }

    try {
      // Format the data according to the server's expectations
      const formattedData = {
        customerId: formData.customerId,
        returnedProducts: formData.returnedProducts.map(product => ({
          productId: product.productId,
          quantity: parseInt(product.quantity),
          reason: product.reason === 'other' ? product.customReason : product.reason
        }))
      };

      const response = await createReturn(formattedData);
      toast.success('Return recorded successfully');
      navigate(`/returns/${response.returnEntry._id}`);
    } catch (error) {
      console.error('Error creating return:', error);
      toast.error(error.response?.data?.message || 'Failed to record return');
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ p: 3 }}>
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h5" gutterBottom>
          Record Product Return
        </Typography>

        <Grid container spacing={3}>
          <Grid item xs={12}>
            <FormControl fullWidth error={!!errors.customerId}>
              <InputLabel>Customer</InputLabel>
              <Select
                value={formData.customerId}
                onChange={handleCustomerChange}
                label="Customer"
              >
                {customers?.map((customer) => (
                  <MenuItem key={customer._id} value={customer._id}>
                    {customer.shopName || customer.name}
                  </MenuItem>
                ))}
              </Select>
              {errors.customerId && (
                <Typography color="error" variant="caption">
                  {errors.customerId}
                </Typography>
              )}
            </FormControl>
          </Grid>
        </Grid>
      </Paper>

      <Paper sx={{ p: 3, mb: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
          <Typography variant="h6">Returned Products</Typography>
          <Button
            startIcon={<AddIcon />}
            onClick={addProduct}
            variant="contained"
            color="primary"
          >
            Add Product
          </Button>
        </Box>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Product</TableCell>
                <TableCell>Quantity</TableCell>
                <TableCell>Reason</TableCell>
                <TableCell>Custom Reason</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {formData.returnedProducts.map((product, index) => (
                <TableRow key={index}>
                  <TableCell>
                    <FormControl fullWidth error={!!errors[`product_${index}`]}>
                      <Select
                        value={product.productId}
                        onChange={(e) => handleProductChange(index, 'productId', e.target.value)}
                      >
                        {products?.map((p) => (
                          <MenuItem key={p._id} value={p._id}>
                            {p.name} ({p.code})
                          </MenuItem>
                        ))}
                      </Select>
                      {errors[`product_${index}`] && (
                        <Typography color="error" variant="caption">
                          {errors[`product_${index}`]}
                        </Typography>
                      )}
                    </FormControl>
                  </TableCell>
                  <TableCell>
                    <TextField
                      type="number"
                      value={product.quantity}
                      onChange={(e) => handleProductChange(index, 'quantity', parseInt(e.target.value))}
                      error={!!errors[`quantity_${index}`]}
                      inputProps={{ min: 1 }}
                    />
                    {errors[`quantity_${index}`] && (
                      <Typography color="error" variant="caption">
                        {errors[`quantity_${index}`]}
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    <FormControl fullWidth error={!!errors[`reason_${index}`]}>
                      <Select
                        value={product.reason}
                        onChange={(e) => handleProductChange(index, 'reason', e.target.value)}
                      >
                        {RETURN_REASONS.map((reason) => (
                          <MenuItem key={reason.value} value={reason.value}>
                            {reason.label}
                          </MenuItem>
                        ))}
                      </Select>
                      {errors[`reason_${index}`] && (
                        <Typography color="error" variant="caption">
                          {errors[`reason_${index}`]}
                        </Typography>
                      )}
                    </FormControl>
                  </TableCell>
                  <TableCell>
                    {product.reason === 'other' && (
                      <TextField
                        fullWidth
                        value={product.customReason}
                        onChange={(e) => handleProductChange(index, 'customReason', e.target.value)}
                        error={!!errors[`customReason_${index}`]}
                        placeholder="Enter custom reason"
                      />
                    )}
                  </TableCell>
                  <TableCell>
                    <IconButton
                      onClick={() => removeProduct(index)}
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
      </Paper>

      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
        <Button
          variant="outlined"
          onClick={() => navigate(-1)}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="contained"
          color="primary"
        >
          Submit Return
        </Button>
      </Box>
    </Box>
  );
};

export default ReturnForm; 