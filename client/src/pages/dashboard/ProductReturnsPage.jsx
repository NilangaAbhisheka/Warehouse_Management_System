import React, { useState, useEffect, useContext } from 'react';
import { Container, Row, Col, Card, Table, Form, Button, Alert, Spinner, Badge, Modal } from 'react-bootstrap';
import { AuthContext } from '../../context/auth/AuthContext';
import SalesRepSidebar from '../../components/layout/SalesRepSidebar';
import axios from 'axios';
import './ManagerDashboard.css';

const ProductReturnsPage = () => {
  const { user } = useContext(AuthContext);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [truckLoad, setTruckLoad] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [quantityReturned, setQuantityReturned] = useState(1);
  const [returnReason, setReturnReason] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [todayReturns, setTodayReturns] = useState([]);

  // Fetch truck load and today's returns data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch today's assignment (truck load)
        const assignmentRes = await axios.get('/api/sales/today-assignment');
        setTruckLoad(assignmentRes.data.truckLoad);
        
        // Fetch today's product returns
        const returnsRes = await axios.get('/api/sales/returns/today');
        setTodayReturns(returnsRes.data);
        
        setLoading(false);
      } catch (err) {
        setError('Error fetching data. Please try again.');
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Handle form submission for returns entry
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate inputs
    if (!selectedProduct) {
      setError('Please select a product');
      return;
    }
    
    if (quantityReturned <= 0) {
      setError('Quantity must be greater than 0');
      return;
    }
    
    if (!returnReason) {
      setError('Please select a reason for return');
      return;
    }
    
    // Find selected product from truck load
    const product = truckLoad.products.find(p => p.productId._id === selectedProduct);
    
    if (!product) {
      setError('Selected product not found');
      return;
    }
    
    try {
      // Submit return entry to API
      const response = await axios.post('/api/sales/returns', {
        truckLoadId: truckLoad._id,
        productId: selectedProduct,
        quantity: quantityReturned,
        reason: returnReason
      });
      
      // Update local state
      setTruckLoad(prevTruckLoad => {
        const updatedProducts = prevTruckLoad.products.map(p => {
          if (p.productId._id === selectedProduct) {
            return {
              ...p,
              quantity: p.quantity + quantityReturned // Increase quantity for returns
            };
          }
          return p;
        });
        
        return {
          ...prevTruckLoad,
          products: updatedProducts
        };
      });
      
      // Add new return to today's returns
      setTodayReturns(prevReturns => [response.data, ...prevReturns]);
      
      // Reset form
      setSelectedProduct('');
      setQuantityReturned(1);
      setReturnReason('');
      
      // Show success message
      setSuccess('Return recorded successfully!');
      setTimeout(() => setSuccess(null), 3000);
      
    } catch (err) {
      setError('Failed to record return. Please try again.');
    }
  };

  // Open confirmation modal
  const confirmReturn = (e) => {
    e.preventDefault();
    
    if (!selectedProduct || quantityReturned <= 0 || !returnReason) {
      setError('Please fill out all fields');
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
                You need to start the sales day first before recording returns. Please go to the 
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
              <h1>Product Returns</h1>
              <p className="lead">Record returned products during your sales route</p>
              {error && <Alert variant="danger">{error}</Alert>}
              {success && <Alert variant="success">{success}</Alert>}
            </Col>
          </Row>

          {/* Returns Entry Form and Today's Returns */}
          <Row>
            <Col lg={4} className="mb-4">
              <Card>
                <Card.Header className="bg-warning text-dark">
                  <h5 className="mb-0">Record Return</h5>
                </Card.Header>
                <Card.Body>
                  <Form onSubmit={confirmReturn}>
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
                          >
                            {product.productId.name} ({product.productId.unit})
                          </option>
                        ))}
                      </Form.Select>
                    </Form.Group>

                    <Form.Group className="mb-3">
                      <Form.Label>Quantity Returned</Form.Label>
                      <Form.Control 
                        type="number" 
                        min="1" 
                        value={quantityReturned} 
                        onChange={(e) => setQuantityReturned(parseInt(e.target.value))}
                        required
                      />
                    </Form.Group>

                    <Form.Group className="mb-3">
                      <Form.Label>Reason for Return</Form.Label>
                      <Form.Select 
                        value={returnReason} 
                        onChange={(e) => setReturnReason(e.target.value)}
                        required
                      >
                        <option value="">-- Select Reason --</option>
                        <option value="damaged">Damaged</option>
                        <option value="expired">Expired</option>
                        <option value="excess">Excess</option>
                      </Form.Select>
                    </Form.Group>

                    <div className="d-grid">
                      <Button variant="warning" type="submit">
                        Record Return
                      </Button>
                    </div>
                  </Form>
                </Card.Body>
              </Card>
            </Col>

            <Col lg={8}>
              <Card>
                <Card.Header className="bg-info text-white">
                  <h5 className="mb-0">Today's Returns</h5>
                </Card.Header>
                <Card.Body>
                  {todayReturns.length > 0 ? (
                    <Table striped hover responsive>
                      <thead>
                        <tr>
                          <th>Time</th>
                          <th>Product</th>
                          <th>Quantity</th>
                          <th>Reason</th>
                        </tr>
                      </thead>
                      <tbody>
                        {todayReturns.map((returnItem) => (
                          <tr key={returnItem._id}>
                            <td>{new Date(returnItem.timestamp).toLocaleTimeString()}</td>
                            <td>{returnItem.productId.name}</td>
                            <td>{returnItem.quantity} {returnItem.productId.unit}</td>
                            <td>
                              <Badge bg={
                                returnItem.reason === 'damaged' ? 'danger' :
                                returnItem.reason === 'expired' ? 'warning' :
                                'secondary'
                              }>
                                {returnItem.reason.charAt(0).toUpperCase() + returnItem.reason.slice(1)}
                              </Badge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  ) : (
                    <Alert variant="info">No returns recorded yet today.</Alert>
                  )}
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Product Inventory */}
          <Row className="mt-4">
            <Col>
              <Card>
                <Card.Header className="bg-primary text-white">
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
                      </tr>
                    </thead>
                    <tbody>
                      {truckLoad.products.map((product) => (
                        <tr key={product.productId._id}>
                          <td>{product.productId.name}</td>
                          <td>{product.productId.category}</td>
                          <td>{product.initialQuantity}</td>
                          <td>{product.quantity}</td>
                          <td>{product.productId.unit}</td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Confirmation Modal */}
          <Modal show={showModal} onHide={() => setShowModal(false)}>
            <Modal.Header closeButton>
              <Modal.Title>Confirm Return</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              {selectedProduct && (
                <>
                  <p>Please confirm the following return:</p>
                  <p><strong>Product:</strong> {truckLoad.products.find(p => p.productId._id === selectedProduct)?.productId.name}</p>
                  <p><strong>Quantity:</strong> {quantityReturned} {truckLoad.products.find(p => p.productId._id === selectedProduct)?.productId.unit}</p>
                  <p><strong>Reason:</strong> {returnReason.charAt(0).toUpperCase() + returnReason.slice(1)}</p>
                </>
              )}
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={() => setShowModal(false)}>
                Cancel
              </Button>
              <Button variant="warning" onClick={(e) => {
                setShowModal(false);
                handleSubmit(e);
              }}>
                Confirm Return
              </Button>
            </Modal.Footer>
          </Modal>
        </Container>
      </div>
    </div>
  );
};

export default ProductReturnsPage; 