import React, { useState, useEffect, useContext } from 'react';
import { Container, Row, Col, Card, Table, Form, Button, Alert, Spinner, Badge, Modal } from 'react-bootstrap';
import { AuthContext } from '../../context/auth/AuthContext';
import SalesRepSidebar from '../../components/layout/SalesRepSidebar';
import axios from 'axios';
import './ManagerDashboard.css';

const LiveSalesEntryPage = () => {
  const { user } = useContext(AuthContext);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [truckLoad, setTruckLoad] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [quantitySold, setQuantitySold] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [todaySales, setTodaySales] = useState([]);

  // Fetch truck load and today's sales data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch today's assignment (truck load)
        const assignmentRes = await axios.get('/api/sales/today-assignment');
        setTruckLoad(assignmentRes.data.truckLoad);
        
        // Fetch today's sales entries
        const salesRes = await axios.get('/api/sales/entries/today');
        setTodaySales(salesRes.data);
        
        setLoading(false);
      } catch (err) {
        setError('Error fetching data. Please try again.');
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Handle form submission for sales entry
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate inputs
    if (!selectedProduct) {
      setError('Please select a product');
      return;
    }
    
    // Ensure quantity is a valid number
    const quantity = Number(quantitySold);
    if (isNaN(quantity) || quantity <= 0) {
      setError('Quantity must be greater than 0');
      return;
    }
    
    // Find selected product from truck load
    const product = truckLoad.products.find(p => p.productId._id === selectedProduct);
    
    if (!product) {
      setError('Selected product not found');
      return;
    }
    
    if (product.quantity < quantity) {
      setError(`Not enough inventory. Only ${product.quantity} available.`);
      return;
    }
    
    try {
      // Submit sales entry to API
      const response = await axios.post('/api/sales/entries', {
        truckLoadId: truckLoad._id,
        productId: selectedProduct,
        quantity: quantity
      });
      
      // Update local state
      setTruckLoad(prevTruckLoad => {
        const updatedProducts = prevTruckLoad.products.map(p => {
          if (p.productId._id === selectedProduct) {
            return {
              ...p,
              quantity: p.quantity - quantity
            };
          }
          return p;
        });
        
        return {
          ...prevTruckLoad,
          products: updatedProducts
        };
      });
      
      // Add new sale to today's sales
      setTodaySales(prevSales => [response.data, ...prevSales]);
      
      // Reset form
      setSelectedProduct('');
      setQuantitySold(1);
      
      // Show success message
      setSuccess('Sale recorded successfully!');
      setTimeout(() => setSuccess(null), 3000);
      
    } catch (err) {
      setError('Failed to record sale. Please try again.');
    }
  };

  // Open confirmation modal
  const confirmSale = (e) => {
    e.preventDefault();
    
    if (!selectedProduct) {
      setError('Please select a product');
      return;
    }
    
    // Ensure quantity is a valid number
    const quantity = Number(quantitySold);
    if (isNaN(quantity) || quantity <= 0) {
      setError('Quantity must be greater than 0');
      return;
    }
    
    const product = truckLoad.products.find(p => p.productId._id === selectedProduct);
    
    if (product.quantity < quantity) {
      setError(`Not enough inventory. Only ${product.quantity} available.`);
      return;
    }
    
    setShowModal(true);
  };

  if (loading) {
    return (
      <div className="dashboard-container">
        <div className="sidebar-container">
          <SalesRepSidebar />
        </div>
        <div className="content-container d-flex justify-content-center align-items-center">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Loading...</span>
          </Spinner>
        </div>
      </div>
    );
  }

  // Check if sales day has been started
  if (!truckLoad || truckLoad.status !== 'in-progress') {
    return (
      <div className="dashboard-container">
        <div className="sidebar-container">
          <SalesRepSidebar />
        </div>
        <div className="content-container">
          <Container fluid>
            <Alert variant="warning">
              <Alert.Heading>Sales Day Not Started</Alert.Heading>
              <p>
                You need to start the sales day first before recording sales. Please go to the 
                dashboard and click the "Start Sales Day" button.
              </p>
            </Alert>
          </Container>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <div className="sidebar-container">
        <SalesRepSidebar />
      </div>
      <div className="content-container">
        <Container fluid>
          <Row className="mb-4">
            <Col>
              <h1>Live Sales Entry</h1>
              <p className="lead">Record sales for your current route</p>
              {error && <Alert variant="danger">{error}</Alert>}
              {success && <Alert variant="success">{success}</Alert>}
            </Col>
          </Row>

          {/* Sales Entry Form and Inventory */}
          <Row>
            <Col lg={4} className="mb-4">
              <Card>
                <Card.Header className="bg-primary text-white">
                  <h5 className="mb-0">Record Sale</h5>
                </Card.Header>
                <Card.Body>
                  <Form onSubmit={confirmSale}>
                    <Form.Group className="mb-3">
                      <Form.Label>Select Product</Form.Label>
                      <Form.Select 
                        value={selectedProduct} 
                        onChange={(e) => setSelectedProduct(e.target.value)}
                        required
                      >
                        <option value="">-- Select a Product --</option>
                        {truckLoad.products.map(product => (
                          <option 
                            key={product.productId._id} 
                            value={product.productId._id}
                            disabled={product.quantity - product.sold - product.returned === 0}
                          >
                            {product.productId.name} ({product.quantity - product.sold - product.returned} {product.productId.unit} available)
                          </option>
                        ))}
                      </Form.Select>
                    </Form.Group>

                    <Form.Group className="mb-3">
                      <Form.Label>Quantity Sold</Form.Label>
                      <Form.Control 
                        type="number" 
                        min="1" 
                        value={quantitySold} 
                        onChange={(e) => {
                          const val = e.target.value;
                          setQuantitySold(val === '' ? '' : parseInt(val) || 1);
                        }}
                        required
                      />
                    </Form.Group>

                    <div className="d-grid">
                      <Button variant="success" type="submit">
                        Record Sale
                      </Button>
                    </div>
                  </Form>
                </Card.Body>
              </Card>
            </Col>

            <Col lg={8}>
              <Card>
                <Card.Header className="bg-info text-white">
                  <h5 className="mb-0">Current Inventory</h5>
                </Card.Header>
                <Card.Body>
                  <Table striped hover responsive>
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Category</th>
                        <th>Initial Qty</th>
                        <th>Current Qty</th>
                        <th>Unit</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {truckLoad.products.map((product) => (
                        <tr key={product.productId._id}>
                          <td>{product.productId.name}</td>
                          <td>{product.productId.category}</td>
                          <td>{product.quantity}</td>
                          <td>{product.quantity - product.sold - product.returned}</td>
                          <td>{product.productId.unit}</td>
                          <td>
                            <Badge bg={
                              product.quantity - product.sold - product.returned === 0 ? 'danger' : 
                              product.quantity - product.sold - product.returned < (product.quantity * 0.2) ? 'warning' : 
                              'success'
                            }>
                              {product.quantity - product.sold - product.returned === 0 ? 'Out of Stock' : 
                               product.quantity - product.sold - product.returned < (product.quantity * 0.2) ? 'Low Stock' : 
                               'In Stock'}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Today's Sales Section */}
          <Row className="mt-4">
            <Col>
              <Card>
                <Card.Header className="bg-success text-white">
                  <h5 className="mb-0">Today's Sales</h5>
                </Card.Header>
                <Card.Body>
                  {todaySales.length > 0 ? (
                    <Table striped hover responsive>
                      <thead>
                        <tr>
                          <th>Time</th>
                          <th>Product</th>
                          <th>Quantity</th>
                          <th>Total Price</th>
                        </tr>
                      </thead>
                      <tbody>
                        {todaySales.map((sale) => (
                          <tr key={sale._id}>
                            <td>{new Date(sale.timestamp).toLocaleTimeString()}</td>
                            <td>{sale.productId.name}</td>
                            <td>{sale.quantity} {sale.productId.unit}</td>
                            <td>${sale.totalPrice.toFixed(2)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  ) : (
                    <Alert variant="info">No sales recorded yet today.</Alert>
                  )}
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Confirmation Modal */}
          <Modal show={showModal} onHide={() => setShowModal(false)}>
            <Modal.Header closeButton>
              <Modal.Title>Confirm Sale</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              {selectedProduct && (
                <>
                  <p>Please confirm the following sale:</p>
                  <p><strong>Product:</strong> {truckLoad.products.find(p => p.productId._id === selectedProduct)?.productId.name}</p>
                  <p><strong>Quantity:</strong> {Number(quantitySold)} {truckLoad.products.find(p => p.productId._id === selectedProduct)?.productId.unit}</p>
                  <p><strong>Price per unit:</strong> ${truckLoad.products.find(p => p.productId._id === selectedProduct)?.productId.price.toFixed(2)}</p>
                  <p><strong>Total price:</strong> ${(truckLoad.products.find(p => p.productId._id === selectedProduct)?.productId.price * Number(quantitySold)).toFixed(2)}</p>
                </>
              )}
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={() => setShowModal(false)}>
                Cancel
              </Button>
              <Button variant="success" onClick={(e) => {
                setShowModal(false);
                handleSubmit(e);
              }}>
                Confirm Sale
              </Button>
            </Modal.Footer>
          </Modal>
        </Container>
      </div>
    </div>
  );
};

export default LiveSalesEntryPage; 