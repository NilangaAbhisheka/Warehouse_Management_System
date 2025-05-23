import React, { useState, useEffect, useContext } from 'react';
import { Container, Row, Col, Card, Table, Form, Button, Spinner, Alert } from 'react-bootstrap';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { AuthContext } from '../../context/auth/AuthContext';
import axios from 'axios';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import MapView from '../../components/dashboard/MapView';
import './TruckDistributionPage.css';

// Register Chart.js components
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const TruckDistributionPage = () => {
  const authContext = useContext(AuthContext);
  const { user } = authContext;

  // State variables
  const [truckStats, setTruckStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [chartData, setChartData] = useState(null);
  const [chartType, setChartType] = useState('sold');
  const [chartView, setChartView] = useState('truck'); // 'truck' or 'route'
  const [selectedRoute, setSelectedRoute] = useState('');
  const [selectedTruck, setSelectedTruck] = useState('');
  const [selectedSalesRep, setSelectedSalesRep] = useState('');
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  
  const [trucks, setTrucks] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [salesReps, setSalesReps] = useState([]);
  const [showMap, setShowMap] = useState(false);
  const [selectedRouteData, setSelectedRouteData] = useState(null);

  // Fetch data
  useEffect(() => {
    // Check if user is owner or warehouse_manager
    if (user && (user.role === 'owner' || user.role === 'warehouse_manager' || user.role === 'admin')) {
      fetchTruckStats();
      fetchFilters();
    }
  }, [user]);

  // Refetch truck stats when filters change
  useEffect(() => {
    if (user && (user.role === 'owner' || user.role === 'warehouse_manager' || user.role === 'admin')) {
      fetchTruckStats();
    }
  }, [selectedTruck, selectedRoute, selectedSalesRep, startDate, endDate]);

  // Update chart data when truck stats or chart type changes
  useEffect(() => {
    if (truckStats.length > 0) {
      updateChartData();
    }
  }, [truckStats, chartType, chartView]);

  const fetchTruckStats = async () => {
    setLoading(true);
    try {
      // Build query parameters
      let queryParams = new URLSearchParams();
      
      if (startDate) {
        queryParams.append('startDate', startDate.toISOString());
      }
      
      if (endDate) {
        queryParams.append('endDate', endDate.toISOString());
      }
      
      if (selectedTruck) {
        queryParams.append('truckId', selectedTruck);
      }

      // Make API request
      const res = await axios.get(`/api/reports/truck-stats?${queryParams.toString()}`);
      
      // Filter results by sales rep and route if selected
      let filteredStats = res.data.data;
      
      if (selectedSalesRep) {
        filteredStats = filteredStats.filter(stat => stat.salesRepId === selectedSalesRep);
      }
      
      if (selectedRoute) {
        filteredStats = filteredStats.filter(stat => stat.routeId === selectedRoute);
      }
      
      setTruckStats(filteredStats);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching truck stats:', err);
      setError('Failed to load truck distribution data. Please try again later.');
      setLoading(false);
    }
  };

  const fetchFilters = async () => {
    try {
      // Fetch trucks
      const trucksRes = await axios.get('/api/trucks');
      setTrucks(trucksRes.data.data);
      
      // Fetch routes
      const routesRes = await axios.get('/api/routes');
      setRoutes(routesRes.data.data);
      
      // Fetch sales reps using the authorized endpoint
      try {
        const salesRepsRes = await axios.get('/api/users/sales-reps');
        setSalesReps(salesRepsRes.data.data);
      } catch (salesRepErr) {
        console.warn('Could not fetch sales representatives:', salesRepErr);
        setSalesReps([]);
        // Don't set global error for this specific issue
      }
    } catch (err) {
      console.error('Error fetching filter data:', err);
      setError('Failed to load filter options. Please try again later.');
    }
  };

  const updateChartData = () => {
    const labels = truckStats.map(stat => 
      chartView === 'truck' ? stat.truckNumber : stat.routeName
    );
    
    const data = truckStats.map(stat => {
      if (chartType === 'sold') return stat.sold;
      if (chartType === 'returned') return stat.returned;
      return stat.productsOut;
    });
    
    const backgroundColor = chartType === 'sold' 
      ? 'rgba(75, 192, 192, 0.6)'
      : chartType === 'returned' 
        ? 'rgba(255, 99, 132, 0.6)' 
        : 'rgba(54, 162, 235, 0.6)';
    
    setChartData({
      labels,
      datasets: [
        {
          label: chartType.charAt(0).toUpperCase() + chartType.slice(1),
          data,
          backgroundColor
        }
      ]
    });
  };

  const handleRouteSelect = async (routeId) => {
    setSelectedRoute(routeId);
    if (routeId && showMap) {
      try {
        const res = await axios.get(`/api/routes/${routeId}`);
        setSelectedRouteData(res.data.data);
      } catch (err) {
        console.error('Error fetching route details:', err);
      }
    } else {
      setSelectedRouteData(null);
    }
  };

  const resetFilters = () => {
    setSelectedTruck('');
    setSelectedRoute('');
    setSelectedSalesRep('');
    setStartDate(null);
    setEndDate(null);
  };

  // Chart options
  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: `${chartType.charAt(0).toUpperCase() + chartType.slice(1)} by ${chartView === 'truck' ? 'Truck' : 'Route'}`,
      },
    },
  };

  if (!user || (user.role !== 'owner' && user.role !== 'warehouse_manager' && user.role !== 'admin')) {
    return (
      <Container>
        <Alert variant="danger">
          You do not have permission to access this page.
        </Alert>
      </Container>
    );
  }

  return (
    <Container fluid className="truck-distribution-container">
      <h1 className="page-title">Truck-wise Distribution Breakdown</h1>

      {/* Filters Section */}
      <Card className="mb-4 filter-card">
        <Card.Header>Filter Data</Card.Header>
        <Card.Body>
          <Form>
            <Row>
              <Col md={3}>
                <Form.Group className="mb-3">
                  <Form.Label>Date Range</Form.Label>
                  <div className="d-flex">
                    <DatePicker
                      selected={startDate}
                      onChange={date => setStartDate(date)}
                      selectsStart
                      startDate={startDate}
                      endDate={endDate}
                      className="form-control date-picker"
                      placeholderText="Start Date"
                    />
                    <DatePicker
                      selected={endDate}
                      onChange={date => setEndDate(date)}
                      selectsEnd
                      startDate={startDate}
                      endDate={endDate}
                      minDate={startDate}
                      className="form-control date-picker ms-2"
                      placeholderText="End Date"
                    />
                  </div>
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group className="mb-3">
                  <Form.Label>Truck</Form.Label>
                  <Form.Select 
                    value={selectedTruck} 
                    onChange={e => setSelectedTruck(e.target.value)}
                  >
                    <option value="">All Trucks</option>
                    {trucks.map(truck => (
                      <option key={truck._id} value={truck._id}>
                        {truck.truckNumber}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group className="mb-3">
                  <Form.Label>Route</Form.Label>
                  <Form.Select 
                    value={selectedRoute} 
                    onChange={e => handleRouteSelect(e.target.value)}
                  >
                    <option value="">All Routes</option>
                    {routes.map(route => (
                      <option key={route._id} value={route._id}>
                        {route.name}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group className="mb-3">
                  <Form.Label>Sales Representative</Form.Label>
                  {salesReps.length > 0 ? (
                    <Form.Select 
                      value={selectedSalesRep} 
                      onChange={e => setSelectedSalesRep(e.target.value)}
                    >
                      <option value="">All Sales Reps</option>
                      {salesReps.map(rep => (
                        <option key={rep._id} value={rep._id}>
                          {rep.name}
                        </option>
                      ))}
                    </Form.Select>
                  ) : (
                    <Form.Control
                      type="text"
                      disabled
                      value="Sales representatives not available"
                      className="text-muted"
                    />
                  )}
                </Form.Group>
              </Col>
            </Row>
            <Row className="mt-2">
              <Col className="d-flex justify-content-end">
                <Button variant="secondary" className="me-2" onClick={resetFilters}>
                  Reset Filters
                </Button>
                <Button variant="primary" onClick={fetchTruckStats}>
                  Apply Filters
                </Button>
              </Col>
            </Row>
          </Form>
        </Card.Body>
      </Card>

      {/* Display error if any */}
      {error && <Alert variant="danger">{error}</Alert>}

      {/* Loading spinner */}
      {loading && (
        <div className="text-center my-5">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Loading...</span>
          </Spinner>
        </div>
      )}

      {/* Stats Table */}
      {!loading && truckStats.length > 0 && (
        <Card className="mb-4">
          <Card.Header>Distribution Statistics</Card.Header>
          <Card.Body className="p-0">
            <div className="table-responsive">
              <Table hover striped className="mb-0">
                <thead>
                  <tr>
                    <th>Truck ID</th>
                    <th>Route</th>
                    <th>Sales Representative</th>
                    <th>Products Out</th>
                    <th>Sold</th>
                    <th>Returned</th>
                    <th>Return %</th>
                  </tr>
                </thead>
                <tbody>
                  {truckStats.map((stat, index) => (
                    <tr key={index}>
                      <td>{stat.truckNumber}</td>
                      <td>{stat.routeName}</td>
                      <td>{stat.salesRepName}</td>
                      <td>{stat.productsOut}</td>
                      <td>{stat.sold}</td>
                      <td>{stat.returned}</td>
                      <td>{stat.returnPercentage}%</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          </Card.Body>
        </Card>
      )}

      {/* No data message */}
      {!loading && truckStats.length === 0 && (
        <Alert variant="info">
          No distribution data found for the selected filters.
        </Alert>
      )}

      {/* Chart Section */}
      {!loading && truckStats.length > 0 && (
        <Row>
          <Col md={8}>
            <Card className="mb-4">
              <Card.Header className="d-flex justify-content-between align-items-center">
                <span>Distribution Chart</span>
                <div className="d-flex align-items-center">
                  <Form.Group className="me-3 mb-0">
                    <Form.Select 
                      size="sm"
                      value={chartType} 
                      onChange={e => setChartType(e.target.value)}
                    >
                      <option value="sold">Sold</option>
                      <option value="returned">Returned</option>
                      <option value="productsOut">Products Out</option>
                    </Form.Select>
                  </Form.Group>
                  <Form.Group className="mb-0">
                    <Form.Select 
                      size="sm"
                      value={chartView} 
                      onChange={e => setChartView(e.target.value)}
                    >
                      <option value="truck">By Truck</option>
                      <option value="route">By Route</option>
                    </Form.Select>
                  </Form.Group>
                </div>
              </Card.Header>
              <Card.Body>
                {chartData && (
                  <Bar options={chartOptions} data={chartData} />
                )}
              </Card.Body>
            </Card>
          </Col>
          <Col md={4}>
            <Card className="mb-4">
              <Card.Header className="d-flex justify-content-between align-items-center">
                <span>Route Map</span>
                <Form.Check 
                  type="switch"
                  id="map-toggle"
                  label="Show Map"
                  checked={showMap}
                  onChange={() => setShowMap(!showMap)}
                />
              </Card.Header>
              <Card.Body className="route-map-container">
                {showMap ? (
                  selectedRouteData ? (
                    <MapView routeData={selectedRouteData} />
                  ) : (
                    <Alert variant="info">
                      Please select a route to view on the map.
                    </Alert>
                  )
                ) : (
                  <div className="text-center py-5">
                    <p>Map view is disabled</p>
                    <Button 
                      variant="outline-primary" 
                      size="sm"
                      onClick={() => setShowMap(true)}
                    >
                      Enable Map
                    </Button>
                  </div>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}
    </Container>
  );
};

export default TruckDistributionPage; 