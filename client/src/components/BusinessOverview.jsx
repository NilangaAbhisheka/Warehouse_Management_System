import React, { useState, useEffect } from 'react';
import axios from '../utils/axios';
import {
  Card,
  CardContent,
  Typography,
  Grid,
  Box,
  CircularProgress,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  IconButton,
  Tooltip,
  Alert
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  Inventory,
  Warning,
  AttachMoney,
  ShoppingCart,
  LocalShipping,
  Cancel,
  Star
} from '@mui/icons-material';
import { Line, Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip as ChartTooltip,
  Legend
} from 'chart.js';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  ChartTooltip,
  Legend
);

const KPICard = ({ title, value, icon: Icon, color, trend, subtitle }) => (
  <Card sx={{ height: '100%' }}>
    <CardContent>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 1,
            width: 40,
            height: 40,
            backgroundColor: `${color}.light`,
            color: `${color}.main`,
            mr: 2
          }}
        >
          <Icon />
        </Box>
        <Box>
          <Typography variant="h6" component="div">
            {typeof value === 'number' ? value.toLocaleString() : value}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {title}
          </Typography>
        </Box>
        {trend && (
          <Box sx={{ ml: 'auto' }}>
            {trend > 0 ? (
              <TrendingUp color="success" />
            ) : (
              <TrendingDown color="error" />
            )}
            <Typography
              variant="body2"
              color={trend > 0 ? 'success.main' : 'error.main'}
            >
              {Math.abs(trend)}%
            </Typography>
          </Box>
        )}
      </Box>
      {subtitle && (
        <Typography variant="body2" color="text.secondary">
          {subtitle}
        </Typography>
      )}
    </CardContent>
  </Card>
);

const BusinessOverview = () => {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const [metricsRes, salesRes, inventoryRes, ordersRes] = await Promise.all([
          axios.get('/api/business/metrics'),
          axios.get('/api/business/sales'),
          axios.get('/api/business/inventory'),
          axios.get('/api/business/orders')
        ]);

        setMetrics({
          ...metricsRes.data.data,
          sales: salesRes.data.data,
          inventory: inventoryRes.data.data,
          orders: ordersRes.data.data
        });
        setError(null);
      } catch (err) {
        setError('Failed to load business metrics');
        console.error('Error fetching business metrics:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchMetrics();
    // Refresh data every 5 minutes
    const interval = setInterval(fetchMetrics, 300000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}>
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

  const salesData = {
    labels: metrics.sales.trends.map(item => item.date),
    datasets: [
      {
        label: 'Sales',
        data: metrics.sales.trends.map(item => item.amount),
        borderColor: 'rgb(75, 192, 192)',
        tension: 0.1
      }
    ]
  };

  const categoryData = {
    labels: metrics.sales.categories.map(cat => cat.name),
    datasets: [{
      data: metrics.sales.categories.map(cat => cat.value),
      backgroundColor: [
        '#FF6384',
        '#36A2EB',
        '#FFCE56',
        '#4BC0C0',
        '#9966FF'
      ]
    }]
  };

  return (
    <Box>
      {/* KPI Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <KPICard
            title="Today's Sales"
            value={`$${metrics.sales.today.toLocaleString()}`}
            icon={AttachMoney}
            color="success"
            trend={metrics.sales.todayTrend}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KPICard
            title="Revenue"
            value={`$${metrics.revenue.toLocaleString()}`}
            icon={TrendingUp}
            color="primary"
            trend={metrics.revenueTrend}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KPICard
            title="Profit"
            value={`$${metrics.profit.toLocaleString()}`}
            icon={TrendingUp}
            color="info"
            trend={metrics.profitTrend}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KPICard
            title="Conversion Rate"
            value={`${metrics.conversionRate}%`}
            icon={TrendingUp}
            color="warning"
            trend={metrics.conversionTrend}
          />
        </Grid>
      </Grid>

      {/* Charts and Details */}
      <Grid container spacing={3}>
        {/* Sales Trend Chart */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Sales Trends
              </Typography>
              <Box sx={{ height: 300 }}>
                <Line
                  data={salesData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                      y: {
                        beginAtZero: true
                      }
                    }
                  }}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Top Categories */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Top Categories
              </Typography>
              <Box sx={{ height: 300 }}>
                <Pie
                  data={categoryData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false
                  }}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Best-Selling Products */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Best-Selling Products
              </Typography>
              <List>
                {metrics.sales.bestSellers.map((product, index) => (
                  <ListItem
                    key={product.id}
                    secondaryAction={
                      <Typography variant="body2" color="text.secondary">
                        {product.soldCount} units
                      </Typography>
                    }
                  >
                    <ListItemIcon>
                      <Star color={index < 3 ? 'warning' : 'action'} />
                    </ListItemIcon>
                    <ListItemText
                      primary={product.name}
                      secondary={`Revenue: $${product.revenue.toLocaleString()}`}
                    />
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Order Summary */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Order Summary
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={4}>
                  <Box sx={{ textAlign: 'center' }}>
                    <ShoppingCart color="primary" sx={{ fontSize: 40 }} />
                    <Typography variant="h6">
                      {metrics.orders.total}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Total Orders
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={4}>
                  <Box sx={{ textAlign: 'center' }}>
                    <LocalShipping color="success" sx={{ fontSize: 40 }} />
                    <Typography variant="h6">
                      {metrics.orders.delivered}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Delivered
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={4}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Cancel color="error" sx={{ fontSize: 40 }} />
                    <Typography variant="h6">
                      {metrics.orders.cancelled}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Cancelled
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Inventory Summary */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Inventory Summary
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">
                    Total Items
                  </Typography>
                  <Typography variant="h6">
                    {metrics.inventory.totalItems}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">
                    Categories
                  </Typography>
                  <Typography variant="h6">
                    {metrics.inventory.categories}
                  </Typography>
                </Grid>
              </Grid>
              <Divider sx={{ my: 2 }} />
              <Typography variant="subtitle2" color="error" gutterBottom>
                Low Stock Items ({metrics.inventory.lowStock.length})
              </Typography>
              <List dense>
                {metrics.inventory.lowStock.map(item => (
                  <ListItem
                    key={item.id}
                    secondaryAction={
                      <Typography variant="body2" color="error">
                        {item.quantity} left
                      </Typography>
                    }
                  >
                    <ListItemIcon>
                      <Warning color="error" />
                    </ListItemIcon>
                    <ListItemText primary={item.name} />
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Inventory Changes */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Recent Inventory Changes
              </Typography>
              <List dense>
                {metrics.inventory.recentChanges.map(change => (
                  <ListItem
                    key={change.id}
                    secondaryAction={
                      <Typography
                        variant="body2"
                        color={change.type === 'added' ? 'success.main' : 'error.main'}
                      >
                        {change.type === 'added' ? '+' : '-'}{change.quantity}
                      </Typography>
                    }
                  >
                    <ListItemText
                      primary={change.productName}
                      secondary={new Date(change.timestamp).toLocaleDateString()}
                    />
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default BusinessOverview; 