import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, Alert, Table } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import Sidebar from '../../components/layout/Sidebar';
import Spinner from '../../components/layout/Spinner';
import { useTruckLoad } from '../../context/truckLoad/TruckLoadContext';
import { useAuth } from '../../context/auth/AuthContext';
import axios from 'axios';

const TruckLoadPage = () => {
  const navigate = useNavigate();
  const { loading, error, createTruckLoad } = useTruckLoad();
  const { token } = useAuth();

  // Form state
  const [formData, setFormData] = useState({
    truckId: '',
    salesRepId: '',
    routeId: '',
    date: new Date(),
    products: [],
    notes: ''
  });

  // Resources state
  const [trucks, setTrucks] = useState([]);
  const [salesReps, setSalesReps] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [products, setProducts] = useState([]);
  const [loadingResources, setLoadingResources] = useState(true);
  const [resourceError, setResourceError] = useState(null);

  // UI state
  const [alertMessage, setAlertMessage] = useState(null);
  const [alertVariant, setAlertVariant] = useState('success');
  const [productsList, setProductsList] = useState([{ productId: '', quantity: 1 }]);

  // Set auth token for axios requests
  const setAuthToken = () => {
    if (token) {
      axios.defaults.headers.common['x-auth-token'] = token;
    } else {
      delete axios.defaults.headers.common['x-auth-token'];
    }
  };

  // Fetch required resources on component mount
  useEffect(() => {
    const fetchResources = async () => {
      setLoadingResources(true);
      setResourceError(null);
      
      // Set the auth token before making API requests
      setAuthToken();

      try {
        const [trucksRes, salesRepsRes, routesRes, productsRes] = await Promise.all([
          axios.get('/api/trucks'),
          axios.get('/api/users/sales-reps'),
          axios.get('/api/routes'),
          axios.get('/api/products')
        ]);

        setTrucks(trucksRes.data.data);
        setSalesReps(salesRepsRes.data.data);
        setRoutes(routesRes.data.data);
        setProducts(productsRes.data.data);
        setLoadingResources(false);
      } catch (err) {
        console.error('Error fetching resources:', err);
        setResourceError('Failed to load necessary data. Please try again later.');
        setLoadingResources(false);
      }
    };

    fetchResources();
  }, [token]);

  // Handle form input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // Handle date change
  const handleDateChange = (date) => {
    setFormData({
      ...formData,
      date
    });
  };

  // Handle product selection changes
  const handleProductChange = (index, e) => {
    const { name, value } = e.target;
    const updatedProducts = [...productsList];
    updatedProducts[index] = {
      ...updatedProducts[index],
      [name]: value
    };
    setProductsList(updatedProducts);
  };

  // Add another product field
  const addProductField = () => {
    setProductsList([...productsList, { productId: '', quantity: 1 }]);
  };

  // Remove a product field
  const removeProductField = (index) => {
    if (productsList.length === 1) {
      return; // Keep at least one product row
    }
    const updatedProducts = [...productsList];
    updatedProducts.splice(index, 1);
    setProductsList(updatedProducts);
  };

  // Handle truck selection - auto-select sales rep and route if available
  const handleTruckSelection = (e) => {
    const truckId = e.target.value;
    handleChange(e);

    if (truckId) {
      const selectedTruck = trucks.find(truck => truck._id === truckId);
      if (selectedTruck) {
        setFormData(prev => ({
          ...prev,
          truckId,
          salesRepId: selectedTruck.salesRepId ? selectedTruck.salesRepId._id : '',
          routeId: selectedTruck.routeId ? selectedTruck.routeId._id : ''
        }));
      }
    }
  };

  // Form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate form
    if (!formData.truckId || !formData.salesRepId || !formData.routeId || !formData.date) {
      setAlertMessage('Please fill all required fields');
      setAlertVariant('danger');
      return;
    }

    // Validate products
    const validProducts = productsList.filter(p => p.productId && p.quantity > 0);
    if (validProducts.length === 0) {
      setAlertMessage('Please add at least one product with valid quantity');
      setAlertVariant('danger');
      return;
    }

    // Create submission data
    const truckLoadData = {
      ...formData,
      products: validProducts
    };

    // Submit the data
    const result = await createTruckLoad(truckLoadData);

    if (result.success) {
      setAlertMessage('Truck loaded successfully!');
      setAlertVariant('success');
      
      // Reset form
      setFormData({
        truckId: '',
        salesRepId: '',
        routeId: '',
        date: new Date(),
        products: [],
        notes: ''
      });
      setProductsList([{ productId: '', quantity: 1 }]);
      
      // Redirect after a short delay
      setTimeout(() => {
        navigate('/manager/dashboard');
      }, 2000);
    } else {
      setAlertMessage(result.error || 'Failed to load truck. Please try again.');
      setAlertVariant('danger');
    }
  };

  // Display loading indicator while fetching resources
  if (loadingResources) {
    return (
      <div className="dashboard-container">
        <div className="sidebar-container">
          <Sidebar />
        </div>
        <div className="content-container">
          <Container fluid>
            <Row className="mb-4">
              <Col>
                <h1>Load Truck</h1>
                <Spinner />
              </Col>
            </Row>
          </Container>
        </div>
      </div>
    );
  }

  // Display error if resources failed to load
  if (resourceError) {
    return (
      <div className="dashboard-container">
        <div className="sidebar-container">
          <Sidebar />
        </div>
        <div className="content-container">
          <Container fluid>
            <Row className="mb-4">
              <Col>
                <h1>Load Truck</h1>
                <Alert variant="danger">{resourceError}</Alert>
              </Col>
            </Row>
          </Container>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <div className="sidebar-container">
        <Sidebar />
      </div>
      <div className="content-container">
        <Container fluid>
          <Row className="mb-4">
            <Col>
              <h1>Load Truck</h1>
              <p className="lead">Prepare trucks for daily distribution</p>
            </Col>
          </Row>

          {/* Alert for success/error messages */}
          {alertMessage && (
            <Row className="mb-3">
              <Col>
                <Alert variant={alertVariant} onClose={() => setAlertMessage(null)} dismissible>
                  {alertMessage}
                </Alert>
              </Col>
            </Row>
          )}

          <Row>
            <Col lg={12}>
              <Card className="shadow-sm mb-4">
                <Card.Header className="bg-primary text-white">
                  <h5 className="mb-0">Truck Load Information</h5>
                </Card.Header>
                <Card.Body>
                  <Form onSubmit={handleSubmit}>
                    <Row>
                      {/* Truck Selection */}
                      <Col md={6} className="mb-3">
                        <Form.Group>
                          <Form.Label>Truck <span className="text-danger">*</span></Form.Label>
                          <Form.Select 
                            name="truckId" 
                            value={formData.truckId} 
                            onChange={handleTruckSelection}
                            required
                          >
                            <option value="">Select a Truck</option>
                            {trucks.map(truck => (
                              <option key={truck._id} value={truck._id}>
                                {truck.truckNumber} {truck.status === 'active' ? '' : `(${truck.status})`}
                              </option>
                            ))}
                          </Form.Select>
                        </Form.Group>
                      </Col>

                      {/* Sales Rep Selection */}
                      <Col md={6} className="mb-3">
                        <Form.Group>
                          <Form.Label>Sales Representative <span className="text-danger">*</span></Form.Label>
                          <Form.Select 
                            name="salesRepId" 
                            value={formData.salesRepId} 
                            onChange={handleChange}
                            required
                          >
                            <option value="">Select a Sales Rep</option>
                            {salesReps.map(rep => (
                              <option key={rep._id} value={rep._id}>{rep.name}</option>
                            ))}
                          </Form.Select>
                        </Form.Group>
                      </Col>
                    </Row>

                    <Row>
                      {/* Route Selection */}
                      <Col md={6} className="mb-3">
                        <Form.Group>
                          <Form.Label>Route <span className="text-danger">*</span></Form.Label>
                          <Form.Select 
                            name="routeId" 
                            value={formData.routeId} 
                            onChange={handleChange}
                            required
                          >
                            <option value="">Select a Route</option>
                            {routes.map(route => (
                              <option key={route._id} value={route._id}>{route.name}</option>
                            ))}
                          </Form.Select>
                        </Form.Group>
                      </Col>

                      {/* Date Picker */}
                      <Col md={6} className="mb-3">
                        <Form.Group>
                          <Form.Label>Date <span className="text-danger">*</span></Form.Label>
                          <DatePicker
                            selected={formData.date}
                            onChange={handleDateChange}
                            className="form-control"
                            dateFormat="MM/dd/yyyy"
                            minDate={new Date()}
                            required
                          />
                        </Form.Group>
                      </Col>
                    </Row>

                    {/* Notes */}
                    <Row className="mb-4">
                      <Col md={12}>
                        <Form.Group>
                          <Form.Label>Notes</Form.Label>
                          <Form.Control
                            as="textarea"
                            name="notes"
                            value={formData.notes}
                            onChange={handleChange}
                            rows={3}
                            placeholder="Add any relevant notes about this truck load"
                          />
                        </Form.Group>
                      </Col>
                    </Row>

                    {/* Product Assignment Section */}
                    <h5 className="mb-3 border-bottom pb-2">Product Assignment</h5>
                    
                    <Table responsive className="mb-3">
                      <thead>
                        <tr>
                          <th>Product</th>
                          <th>Quantity</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {productsList.map((product, index) => (
                          <tr key={index}>
                            <td>
                              <Form.Select
                                name="productId"
                                value={product.productId}
                                onChange={(e) => handleProductChange(index, e)}
                                required
                              >
                                <option value="">Select a Product</option>
                                {products.map(p => (
                                  <option key={p._id} value={p._id}>{p.name}</option>
                                ))}
                              </Form.Select>
                            </td>
                            <td>
                              <Form.Control
                                type="number"
                                name="quantity"
                                min="1"
                                value={product.quantity}
                                onChange={(e) => handleProductChange(index, e)}
                                required
                              />
                            </td>
                            <td>
                              <Button 
                                variant="danger" 
                                size="sm"
                                onClick={() => removeProductField(index)}
                                disabled={productsList.length === 1}
                              >
                                <i className="fas fa-trash"></i> Remove
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>

                    <Button 
                      variant="secondary" 
                      onClick={addProductField} 
                      className="mb-3"
                    >
                      <i className="fas fa-plus"></i> Add Product
                    </Button>

                    {/* Submit Buttons */}
                    <Row className="mt-4">
                      <Col>
                        <Button 
                          variant="primary" 
                          type="submit" 
                          className="me-2"
                          disabled={loading}
                        >
                          {loading ? (
                            <>
                              <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                              Loading...
                            </>
                          ) : (
                            <>
                              <i className="fas fa-truck-loading me-2"></i>
                              Load Truck
                            </>
                          )}
                        </Button>
                        <Button 
                          variant="secondary" 
                          onClick={() => navigate('/manager/dashboard')}
                        >
                          Cancel
                        </Button>
                      </Col>
                    </Row>
                  </Form>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      </div>
    </div>
  );
};

export default TruckLoadPage; 