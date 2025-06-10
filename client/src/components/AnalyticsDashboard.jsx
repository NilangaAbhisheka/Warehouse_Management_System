import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Button,
  ButtonGroup,
  CircularProgress,
  Alert,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tooltip,
  CardActionArea
} from '@mui/material';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as ChartTooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { FaFilePdf, FaFileExcel, FaSync, FaChartLine, FaArrowUp, FaArrowDown } from 'react-icons/fa';
import { jsPDF } from 'jspdf';
import * as XLSX from 'xlsx';
import axios from '../utils/axios';
import { format, subDays, startOfWeek, endOfWeek, startOfMonth, endOfMonth, subMonths, subYears } from 'date-fns';

const AnalyticsDashboard = () => {
  const [timeRange, setTimeRange] = useState('daily');
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [comparisonPeriod, setComparisonPeriod] = useState('lastYear');
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [dialogOpen, setDialogOpen] = useState(false);

  const getDateRange = useCallback(() => {
    const now = new Date();
    switch (timeRange) {
      case 'daily':
        return {
          start: subDays(now, 1),
          end: now
        };
      case 'weekly':
        return {
          start: startOfWeek(now),
          end: endOfWeek(now)
        };
      case 'monthly':
        return {
          start: startOfMonth(now),
          end: endOfMonth(now)
        };
      default:
        return {
          start: subDays(now, 1),
          end: now
        };
    }
  }, [timeRange]);

  const fetchMetrics = useCallback(async () => {
    try {
      const dateRange = getDateRange();
      const comparisonDate = comparisonPeriod === 'lastYear' ? subYears(new Date(), 1) : subMonths(new Date(), 1);
      
      const [currentData, comparisonData] = await Promise.all([
        axios.get('/api/analytics/metrics', {
          params: {
            startDate: dateRange.start.toISOString(),
            endDate: dateRange.end.toISOString()
          }
        }),
        axios.get('/api/analytics/metrics', {
          params: {
            startDate: subYears(dateRange.start, 1).toISOString(),
            endDate: subYears(dateRange.end, 1).toISOString()
          }
        })
      ]);

      setMetrics({
        current: currentData.data,
        comparison: comparisonData.data
      });
      setLastUpdate(new Date());
      setError(null);
    } catch (err) {
      setError('Failed to fetch analytics data');
      console.error('Error fetching metrics:', err);
    } finally {
      setLoading(false);
    }
  }, [timeRange, comparisonPeriod, getDateRange]);

  // Initial fetch
  useEffect(() => {
    fetchMetrics();
  }, [fetchMetrics]);

  // Real-time updates every 5 minutes
  useEffect(() => {
    const interval = setInterval(fetchMetrics, 300000);
    return () => clearInterval(interval);
  }, [fetchMetrics]);

  const exportToPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text('Analytics Report', 20, 20);
    
    // Add report details
    doc.setFontSize(12);
    doc.text(`Time Range: ${timeRange}`, 20, 40);
    doc.text(`Generated on: ${format(new Date(), 'PPpp')}`, 20, 50);
    
    // Add metrics
    if (metrics?.current) {
      doc.text('Current Period Metrics:', 20, 70);
      Object.entries(metrics.current).forEach(([key, value], index) => {
        doc.text(`${key}: ${value}`, 30, 80 + (index * 10));
      });
    }
    
    doc.save(`analytics-report-${timeRange}.pdf`);
  };

  const exportToExcel = () => {
    const wb = XLSX.utils.book_new();
    
    // Convert metrics to worksheet format
    const wsData = [
      ['Metric', 'Current Period', 'Comparison Period'],
      ...Object.keys(metrics?.current || {}).map(key => [
        key,
        metrics?.current[key],
        metrics?.comparison[key]
      ])
    ];
    
    const ws = XLSX.utils.aoa_to_sheet(wsData);
    XLSX.utils.book_append_sheet(wb, ws, 'Analytics Data');
    XLSX.writeFile(wb, `analytics-report-${timeRange}.xlsx`);
  };

  const handleCardClick = () => {
    setDialogOpen(true);
  };

  const handleClose = () => {
    setDialogOpen(false);
  };

  const getSummaryMetrics = () => {
    if (!metrics?.current?.metrics) return null;
    const current = metrics.current.metrics;
    const comparison = metrics.comparison?.metrics || {};
    
    const calculateChange = (current, previous) => {
      if (!previous) return 0;
      return ((current - previous) / previous) * 100;
    };

    return {
      revenue: {
        value: current.totalRevenue,
        change: calculateChange(current.totalRevenue, comparison.totalRevenue)
      },
      orders: {
        value: current.totalOrders,
        change: calculateChange(current.totalOrders, comparison.totalOrders)
      },
      avgOrder: {
        value: current.avgOrderValue,
        change: calculateChange(current.avgOrderValue, comparison.avgOrderValue)
      }
    };
  };

  if (loading) {
    return (
      <Card>
        <CardContent>
          <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
            <CircularProgress />
          </Box>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mb: 2 }}>
        {error}
      </Alert>
    );
  }

  const summaryMetrics = getSummaryMetrics();

  const MetricDisplay = ({ title, value, change }) => (
    <Box>
      <Typography variant="subtitle2" color="text.secondary">
        {title}
      </Typography>
      <Typography variant="h5">
        ${value?.toLocaleString()}
      </Typography>
      <Typography 
        variant="body2" 
        color={change >= 0 ? "success.main" : "error.main"}
        sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
      >
        {change >= 0 ? <FaArrowUp /> : <FaArrowDown />}
        {Math.abs(change).toFixed(1)}%
      </Typography>
    </Box>
  );

  return (
    <>
      {/* Summary Card */}
      <Card>
        <CardActionArea onClick={handleCardClick}>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6" component="div" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <FaChartLine /> Analytics Overview
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Last updated: {format(lastUpdate, 'PP p')}
              </Typography>
            </Box>
            <Grid container spacing={3}>
              <Grid item xs={4}>
                <MetricDisplay 
                  title="Revenue" 
                  value={summaryMetrics?.revenue.value} 
                  change={summaryMetrics?.revenue.change} 
                />
              </Grid>
              <Grid item xs={4}>
                <MetricDisplay 
                  title="Orders" 
                  value={summaryMetrics?.orders.value} 
                  change={summaryMetrics?.orders.change} 
                />
              </Grid>
              <Grid item xs={4}>
                <MetricDisplay 
                  title="Avg. Order Value" 
                  value={summaryMetrics?.avgOrder.value} 
                  change={summaryMetrics?.avgOrder.change} 
                />
              </Grid>
            </Grid>
          </CardContent>
        </CardActionArea>
      </Card>

      {/* Detailed Dialog */}
      <Dialog 
        open={dialogOpen} 
        onClose={handleClose}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6">Detailed Analytics</Typography>
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                Last updated: {format(lastUpdate, 'PPpp')}
              </Typography>
              <Tooltip title="Refresh data">
                <IconButton size="small" onClick={fetchMetrics}>
                  <FaSync />
                </IconButton>
              </Tooltip>
            </Box>
          </Box>
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={3} sx={{ mb: 3 }}>
            <Grid item xs={12} md={6}>
              <ButtonGroup variant="outlined" fullWidth>
                <Button
                  variant={timeRange === 'daily' ? 'contained' : 'outlined'}
                  onClick={() => setTimeRange('daily')}
                >
                  Daily
                </Button>
                <Button
                  variant={timeRange === 'weekly' ? 'contained' : 'outlined'}
                  onClick={() => setTimeRange('weekly')}
                >
                  Weekly
                </Button>
                <Button
                  variant={timeRange === 'monthly' ? 'contained' : 'outlined'}
                  onClick={() => setTimeRange('monthly')}
                >
                  Monthly
                </Button>
              </ButtonGroup>
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Compare With</InputLabel>
                <Select
                  value={comparisonPeriod}
                  onChange={(e) => setComparisonPeriod(e.target.value)}
                  label="Compare With"
                >
                  <MenuItem value="lastYear">Last Year</MenuItem>
                  <MenuItem value="lastMonth">Last Month</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>

          <Box sx={{ mb: 3, display: 'flex', gap: 2 }}>
            <Button
              startIcon={<FaFilePdf />}
              variant="contained"
              onClick={exportToPDF}
            >
              Export PDF
            </Button>
            <Button
              startIcon={<FaFileExcel />}
              variant="contained"
              color="success"
              onClick={exportToExcel}
            >
              Export Excel
            </Button>
          </Box>

          <Grid container spacing={3}>
            {/* Sales Comparison Chart */}
            <Grid item xs={12}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Sales Comparison
                  </Typography>
                  <ResponsiveContainer width="100%" height={400}>
                    <LineChart data={metrics?.current?.salesByDate}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <ChartTooltip />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="revenue"
                        name="Current Period"
                        stroke="#8884d8"
                      />
                      <Line
                        type="monotone"
                        dataKey="comparisonRevenue"
                        name={comparisonPeriod === 'lastYear' ? 'Last Year' : 'Last Month'}
                        stroke="#82ca9d"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </Grid>

            {/* Revenue Comparison Chart */}
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Revenue Comparison
                  </Typography>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={[
                      {
                        period: 'Current',
                        revenue: metrics?.current?.metrics?.totalRevenue || 0
                      },
                      {
                        period: comparisonPeriod === 'lastYear' ? 'Last Year' : 'Last Month',
                        revenue: metrics?.comparison?.metrics?.totalRevenue || 0
                      }
                    ]}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="period" />
                      <YAxis />
                      <ChartTooltip />
                      <Legend />
                      <Bar dataKey="revenue" fill="#8884d8" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </Grid>

            {/* Orders Comparison Chart */}
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Orders Comparison
                  </Typography>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={[
                      {
                        period: 'Current',
                        orders: metrics?.current?.metrics?.totalOrders || 0
                      },
                      {
                        period: comparisonPeriod === 'lastYear' ? 'Last Year' : 'Last Month',
                        orders: metrics?.comparison?.metrics?.totalOrders || 0
                      }
                    ]}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="period" />
                      <YAxis />
                      <ChartTooltip />
                      <Legend />
                      <Bar dataKey="orders" fill="#82ca9d" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Close</Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default AnalyticsDashboard; 