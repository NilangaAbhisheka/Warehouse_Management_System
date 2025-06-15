import React, { useState, useEffect } from 'react';
import axios from '../utils/axios';
import {
  Card,
  CardContent,
  Typography,
  Grid,
  Box,
  CircularProgress,
  Container,
  Tooltip,
  Alert,
  ToggleButtonGroup,
  ToggleButton,
  Button
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  Inventory,
  AttachMoney,
  People,
  Percent,
  Refresh
} from '@mui/icons-material';
import { Line, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip as ChartTooltip,
  Legend,
  Filler
} from 'chart.js';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  ChartTooltip,
  Legend,
  Filler
);

const KPICard = ({ title, value, icon: Icon, color, trend, subtitle }) => (
  <Card sx={{ height: '100%', transition: 'transform 0.2s', '&:hover': { transform: 'translateY(-4px)' } }}>
    <CardContent>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 1,
            width: 48,
            height: 48,
            backgroundColor: `${color}.light`,
            color: `${color}.main`,
            mr: 2
          }}
        >
          <Icon sx={{ fontSize: 28 }} />
        </Box>
        <Box>
          <Typography variant="h4" component="div" sx={{ fontWeight: 'bold' }}>
            {typeof value === 'number' 
              ? value.toLocaleString(undefined, { 
                  style: title.includes('Margin') ? 'percent' : 'currency',
                  currency: 'USD',
                  minimumFractionDigits: title.includes('Margin') ? 1 : 0,
                  maximumFractionDigits: title.includes('Margin') ? 1 : 0
                })
              : value}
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
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [timeFrame, setTimeFrame] = useState('monthly');
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async (forceRefresh = false) => {
    try {
      setLoading(true);
      const endpoint = forceRefresh ? '/api/business-metrics/update' : '/api/business-metrics';
      const response = await axios.get(endpoint);
      setData(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to load business metrics');
      console.error('Error fetching business metrics:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
    // Refresh data every 5 minutes
    const interval = setInterval(() => fetchData(), 300000);
    return () => clearInterval(interval);
  }, []);

  const handleTimeFrameChange = (event, newTimeFrame) => {
    if (newTimeFrame !== null) {
      setTimeFrame(newTimeFrame);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchData(true);
  };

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

  const salesChartData = {
    labels: timeFrame === 'monthly' ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] : ['Q1', 'Q2', 'Q3', 'Q4'],
    datasets: [
      {
        label: 'Sales',
        data: timeFrame === 'monthly' ? data.monthlyData.sales : data.quarterlyData.sales,
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.1)',
        fill: true,
        tension: 0.4
      }
    ]
  };

  const inventoryChartData = {
    labels: timeFrame === 'monthly' ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] : ['Q1', 'Q2', 'Q3', 'Q4'],
    datasets: [
      {
        label: 'Inventory Turnover',
        data: timeFrame === 'monthly' ? data.monthlyData.inventoryTurnover : data.quarterlyData.inventoryTurnover,
        backgroundColor: 'rgba(54, 162, 235, 0.8)',
      }
    ]
  };

  const expensesChartData = {
    labels: timeFrame === 'monthly' ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] : ['Q1', 'Q2', 'Q3', 'Q4'],
    datasets: [
      {
        label: 'Operating Expenses',
        data: timeFrame === 'monthly' ? data.monthlyData.operatingExpenses : data.quarterlyData.operatingExpenses,
        backgroundColor: 'rgba(255, 99, 132, 0.8)',
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
      },
      tooltip: {
        mode: 'index',
        intersect: false,
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: (value) => `$${value.toLocaleString()}`
        }
      }
    }
  };

  return (
    <Container maxWidth="xl">
      <Box sx={{ py: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
            Business Overview
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <ToggleButtonGroup
              value={timeFrame}
              exclusive
              onChange={handleTimeFrameChange}
              aria-label="time frame"
            >
              <ToggleButton value="monthly" aria-label="monthly view">
                Monthly
              </ToggleButton>
              <ToggleButton value="quarterly" aria-label="quarterly view">
                Quarterly
              </ToggleButton>
            </ToggleButtonGroup>
            <Button
              variant="outlined"
              startIcon={<Refresh />}
              onClick={handleRefresh}
              disabled={refreshing}
            >
              {refreshing ? 'Refreshing...' : 'Refresh Data'}
            </Button>
          </Box>
        </Box>

        {/* KPI Cards */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Tooltip title="Total sales for the current period">
              <div>
                <KPICard
                  title="Total Sales"
                  value={data.totalSales}
                  icon={AttachMoney}
                  color="success"
                  trend={5.2}
                />
              </div>
            </Tooltip>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Tooltip title="Current value of all inventory items">
              <div>
                <KPICard
                  title="Inventory Value"
                  value={data.inventoryValue}
                  icon={Inventory}
                  color="primary"
                  trend={-2.1}
                />
              </div>
            </Tooltip>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Tooltip title="Number of active clients">
              <div>
                <KPICard
                  title="Active Clients"
                  value={data.activeClients}
                  icon={People}
                  color="info"
                  trend={8.4}
                />
              </div>
            </Tooltip>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Tooltip title="Current profit margin percentage">
              <div>
                <KPICard
                  title="Profit Margin"
                  value={data.profitMargin / 100}
                  icon={Percent}
                  color="warning"
                  trend={3.7}
                />
              </div>
            </Tooltip>
          </Grid>
        </Grid>

        {/* Charts */}
        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <Card sx={{ height: 400 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Sales Trends
                </Typography>
                <Box sx={{ height: 300 }}>
                  <Line data={salesChartData} options={chartOptions} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={4}>
            <Card sx={{ height: 400 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Inventory Turnover
                </Typography>
                <Box sx={{ height: 300 }}>
                  <Bar data={inventoryChartData} options={chartOptions} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12}>
            <Card sx={{ height: 400 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Operating Expenses
                </Typography>
                <Box sx={{ height: 300 }}>
                  <Bar data={expensesChartData} options={chartOptions} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>
    </Container>
  );
};

export default BusinessOverview; 