import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
} from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import { getReturnById, getReturnInvoice } from '../../services/returnService';
import { useAuth } from '../../context/auth/AuthContext';
import { toast } from 'react-toastify';
import { format } from 'date-fns';
import { FaDownload, FaArrowLeft } from 'react-icons/fa';
import { Card, Spinner } from 'react-bootstrap';

const ReturnDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [returnData, setReturnData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchReturnDetails = async () => {
      try {
        const data = await getReturnById(id);
        setReturnData(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchReturnDetails();
  }, [id]);

  const handleDownloadInvoice = async () => {
    try {
      const blob = await getReturnInvoice(id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `return-invoice-${returnData.returnNumber}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      toast.error('Error downloading invoice');
    }
  };

  if (loading) {
    return <Typography>Loading...</Typography>;
  }

  if (error) {
    return <Typography color="error">{error}</Typography>;
  }

  if (!returnData) {
    return <Typography>Return not found</Typography>;
  }

  return (
    <Box sx={{ p: 3 }}>
      <Paper sx={{ p: 3, mb: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
          <Typography variant="h5">Return Details</Typography>
          <Button
            startIcon={<DownloadIcon />}
            onClick={handleDownloadInvoice}
            variant="contained"
            color="primary"
          >
            Download Invoice
          </Button>
        </Box>

        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle1" gutterBottom>
              Customer Information
            </Typography>
            <Typography>
              <strong>Name:</strong> {returnData.customerId.name}
            </Typography>
            <Typography>
              <strong>Address:</strong> {returnData.customerId.address}
            </Typography>
            <Typography>
              <strong>Phone:</strong> {returnData.customerId.phone}
            </Typography>
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="subtitle1" gutterBottom>
              Return Information
            </Typography>
            <Typography>
              <strong>Invoice Number:</strong> {returnData.invoiceNumber}
            </Typography>
            <Typography>
              <strong>Date:</strong>{' '}
              {new Date(returnData.timestamp).toLocaleDateString()}
            </Typography>
            <Typography>
              <strong>Status:</strong>{' '}
              <Chip
                label={returnData.status}
                color={
                  returnData.status === 'processed'
                    ? 'success'
                    : returnData.status === 'cancelled'
                    ? 'error'
                    : 'warning'
                }
                size="small"
              />
            </Typography>
          </Grid>
        </Grid>
      </Paper>

      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Returned Products
        </Typography>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Product</TableCell>
                <TableCell>Quantity</TableCell>
                <TableCell>Reason</TableCell>
                <TableCell>Custom Reason</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {returnData.returnedProducts.map((product, index) => (
                <TableRow key={index}>
                  <TableCell>{product.productId.name}</TableCell>
                  <TableCell>{product.quantity}</TableCell>
                  <TableCell>{product.reason}</TableCell>
                  <TableCell>{product.customReason || '-'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
          <Typography variant="h6">
            Total Items: {returnData.totalItems}
          </Typography>
        </Box>
      </Paper>

      <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
        <Button
          variant="outlined"
          onClick={() => navigate(-1)}
        >
          Back
        </Button>
      </Box>
    </Box>
  );
};

export default ReturnDetails; 