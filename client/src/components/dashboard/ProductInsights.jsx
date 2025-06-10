import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import {
  Card,
  CardContent,
  Typography,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  CircularProgress,
  Box,
  Alert,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  TextField
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import axios from '../../utils/axios';

const ProductInsights = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dateRange, setDateRange] = useState({
    startDate: new Date(new Date().setDate(new Date().getDate() - 30)),
    endDate: new Date()
  });
  const [salesRankings, setSalesRankings] = useState({ topSelling: [], bottomSelling: [] });
  const [movementAnalysis, setMovementAnalysis] = useState({ fastMoving: [], slowMoving: [] });
  const [returnRates, setReturnRates] = useState([]);
  const [timeFrame, setTimeFrame] = useState('30');

  useEffect(() => {
    fetchData();
  }, [dateRange, timeFrame]);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [rankingsRes, movementRes, returnsRes] = await Promise.all([
        axios.get('/api/product-insights/sales-rankings', {
          params: {
            startDate: format(dateRange.startDate, 'yyyy-MM-dd'),
            endDate: format(dateRange.endDate, 'yyyy-MM-dd')
          }
        }),
        axios.get('/api/product-insights/movement-analysis', {
          params: { days: timeFrame }
        }),
        axios.get('/api/product-insights/return-rates', {
          params: {
            startDate: format(dateRange.startDate, 'yyyy-MM-dd'),
            endDate: format(dateRange.endDate, 'yyyy-MM-dd')
          }
        })
      ]);

      setSalesRankings(rankingsRes.data.data);
      setMovementAnalysis(movementRes.data.data);
      setReturnRates(returnsRes.data.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Error fetching product insights');
    } finally {
      setLoading(false);
    }
  };

  const handleDateChange = (field) => (date) => {
    setDateRange(prev => ({ ...prev, [field]: date }));
  };

  const handleTimeFrameChange = (event) => {
    setTimeFrame(event.target.value);
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mb: 2 }}>
        {error}
      </Alert>
    );
  }

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box sx={{ p: 3 }}>
        <Typography variant="h4" gutterBottom>
          Product Insights
        </Typography>

        {/* Date Range and Time Frame Controls */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} md={4}>
            <DatePicker
              label="Start Date"
              value={dateRange.startDate}
              onChange={handleDateChange('startDate')}
              renderInput={(params) => <TextField {...params} fullWidth />}
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <DatePicker
              label="End Date"
              value={dateRange.endDate}
              onChange={handleDateChange('endDate')}
              renderInput={(params) => <TextField {...params} fullWidth />}
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <FormControl fullWidth>
              <InputLabel>Analysis Time Frame</InputLabel>
              <Select
                value={timeFrame}
                onChange={handleTimeFrameChange}
                label="Analysis Time Frame"
              >
                <MenuItem value="7">Last 7 Days</MenuItem>
                <MenuItem value="30">Last 30 Days</MenuItem>
                <MenuItem value="90">Last 90 Days</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>

        {/* Sales Rankings */}
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Top Selling Products
                </Typography>
                <TableContainer component={Paper}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Product</TableCell>
                        <TableCell align="right">Quantity Sold</TableCell>
                        <TableCell align="right">Current Stock</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {salesRankings.topSelling.map((product) => (
                        <TableRow key={product._id}>
                          <TableCell>{product.name}</TableCell>
                          <TableCell align="right">{product.totalQuantity}</TableCell>
                          <TableCell align="right">{product.currentStock}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Bottom Selling Products
                </Typography>
                <TableContainer component={Paper}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Product</TableCell>
                        <TableCell align="right">Quantity Sold</TableCell>
                        <TableCell align="right">Current Stock</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {salesRankings.bottomSelling.map((product) => (
                        <TableRow key={product._id}>
                          <TableCell>{product.name}</TableCell>
                          <TableCell align="right">{product.totalQuantity}</TableCell>
                          <TableCell align="right">{product.currentStock}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Movement Analysis */}
        <Grid container spacing={3} sx={{ mt: 2 }}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Fast Moving Products
                </Typography>
                <TableContainer component={Paper}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Product</TableCell>
                        <TableCell align="right">Daily Average</TableCell>
                        <TableCell align="right">Current Stock</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {movementAnalysis.fastMoving.map((product) => (
                        <TableRow key={product._id}>
                          <TableCell>{product.name}</TableCell>
                          <TableCell align="right">
                            {product.dailyAverage.toFixed(2)}
                          </TableCell>
                          <TableCell align="right">{product.currentStock}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Slow Moving Products
                </Typography>
                <TableContainer component={Paper}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Product</TableCell>
                        <TableCell align="right">Daily Average</TableCell>
                        <TableCell align="right">Current Stock</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {movementAnalysis.slowMoving.map((product) => (
                        <TableRow key={product._id}>
                          <TableCell>{product.name}</TableCell>
                          <TableCell align="right">
                            {product.dailyAverage.toFixed(2)}
                          </TableCell>
                          <TableCell align="right">{product.currentStock}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Return Rates */}
        <Grid container spacing={3} sx={{ mt: 2 }}>
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Product Return Rates
                </Typography>
                <TableContainer component={Paper}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Product</TableCell>
                        <TableCell align="right">Total Returns</TableCell>
                        <TableCell align="right">Total Sold</TableCell>
                        <TableCell align="right">Return Rate</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {returnRates.map((product) => (
                        <TableRow key={product._id}>
                          <TableCell>{product.name}</TableCell>
                          <TableCell align="right">{product.totalReturns}</TableCell>
                          <TableCell align="right">{product.totalSold}</TableCell>
                          <TableCell align="right">
                            {product.returnRate.toFixed(2)}%
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>
    </LocalizationProvider>
  );
};

export default ProductInsights; 