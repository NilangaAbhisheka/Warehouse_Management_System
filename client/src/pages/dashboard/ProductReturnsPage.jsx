import React, { useState, useEffect, useContext } from 'react';
import { Container, Row, Col, Card, Table, Form, Button, Alert, Spinner, Badge, Modal } from 'react-bootstrap';
import { AuthContext } from '../../context/auth/AuthContext';
import SalesRepSidebar from '../../components/layout/SalesRepSidebar';
import CustomerSelect from '../../components/CustomerSelect';
import axios from 'axios';
import './ManagerDashboard.css';

const ProductReturnsPage = () => {
  const { user } = useContext(AuthContext);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [truckLoad, setTruckLoad] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [returnQuantity, setReturnQuantity] = useState(1);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [todayReturns, setTodayReturns] = useState([]);
  const [generatingReturnNote, setGeneratingReturnNote] = useState(false);

  // Fetch truck load and today's returns data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch today's assignment (truck load)
        const assignmentRes = await axios.get('/api/sales/today-assignment');
        setTruckLoad(assignmentRes.data.truckLoad);
        
        // Fetch today's returns
        const returnsRes = await axios.get('/api/returns/today');
        setTodayReturns(returnsRes.data);
        
        setLoading(false);
      } catch (err) {
        setError('Error fetching data. Please try again.');
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Handle form submission for returns
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate inputs
    if (!selectedProduct) {
      setError('Please select a product');
      return;
    }
    
    if (!selectedCustomer) {
      setError('Please select a customer');
      return;
    }
    
    // Ensure quantity is a valid number
    const quantity = Number(returnQuantity);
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
    
    if (product.sold < quantity) {
      setError(`Cannot return more than sold quantity (${product.sold} ${product.productId.unit})`);
      return;
    }
    
    try {
      // Submit return to API
      const response = await axios.post('/api/returns', {
        truckLoadId: truckLoad._id,
        productId: selectedProduct,
        quantity: quantity,
        customerId: selectedCustomer._id
      });
      
      // Update local state
      setTruckLoad(prevTruckLoad => {
        const updatedProducts = prevTruckLoad.products.map(p => {
          if (p.productId._id === selectedProduct) {
            return {
              ...p,
              returned: p.returned + quantity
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
      
      // Generate return note
      setGeneratingReturnNote(true);
      try {
        const returnNoteResponse = await axios.post('/api/returns/generate-return-note', {
          returnId: response.data._id
        });
        
        // Open return note in new tab
        window.open(returnNoteResponse.data.filePath, '_blank');
      } catch (returnNoteError) {
        console.error('Error generating return note:', returnNoteError);
      }
      setGeneratingReturnNote(false);
      
      // Reset form
      setSelectedProduct('');
      setReturnQuantity(1);
      setSelectedCustomer(null);
      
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
    
    if (!selectedProduct) {
      setError('Please select a product');
      return;
    }
    
    if (!selectedCustomer) {
      setError('Please select a customer');
      return;
    }
    
    // Ensure quantity is a valid number
    const quantity = Number(returnQuantity);
    if (isNaN(quantity) || quantity <= 0) {
      setError('Quantity must be greater than 0');
      return;
    }
    
    const product = truckLoad.products.find(p => p.productId._id === selectedProduct);
    
    if (product.sold < quantity) {
      setError(`Cannot return more than sold quantity (${product.sold} ${product.productId.unit})`);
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
              <p className="lead">Record product returns for your current route</p>
              {error && <Alert variant="danger">{error}</Alert>}
              {success && <Alert variant="success">{success}</Alert>}
            </Col>
          </Row>

          {/* Returns Entry Form and Inventory */}
          <Row>
            <Col lg={4} className="mb-4">
              <Card>
                <Card.Header className="bg-primary text-white">
                  <h5 className="mb-0">Record Return</h5>
                </Card.Header>
                <Card.Body>
                  <Form onSubmit={confirmReturn}>
                    <Form.Group className="mb-3">
                      <Form.Label>Select Customer</Form.Label>
                      <CustomerSelect
                        value={selectedCustomer}
                        onChange={setSelectedCustomer}
                        error={error && !selectedCustomer}
                        helperText={error && !selectedCustomer ? 'Please select a customer' : ''}
                      />
                    </Form.Group>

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
                            disabled={product.sold === 0}
                          >
                            {product.productId.name} ({product.sold} {product.productId.unit} sold)
                          </option>
                        ))}
                      </Form.Select>
                    </Form.Group>

                    <Form.Group className="mb-3">
                      <Form.Label>Return Quantity</Form.Label>
                      <Form.Control 
                        type="number" 
                        min="1" 
                        value={returnQuantity} 
                        onChange={(e) => {
                          const val = e.target.value;
                          setReturnQuantity(val === '' ? '' : parseInt(val) || 1);
                        }}
                        required
                      />
                    </Form.Group>

                    <div className="d-grid">
                      <Button 
                        variant="success" 
                        type="submit"
                        disabled={generatingReturnNote}
                      >
                        {generatingReturnNote ? (
                          <>
                            <Spinner
                              as="span"
                              animation="border"
                              size="sm"
                              role="status"
                              aria-hidden="true"
                              className="me-2"
                            />
                            Generating Return Note...
                          </>
                        ) : (
                          'Record Return'
                        )}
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
                  <Table responsive hover>
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Available</th>
                        <th>Sold</th>
                        <th>Returned</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {truckLoad.products.map(product => {
                        const available = product.quantity - product.sold - product.returned;
                        return (
                          <tr key={product.productId._id}>
                            <td>{product.productId.name}</td>
                            <td>{available} {product.productId.unit}</td>
                            <td>{product.sold} {product.productId.unit}</td>
                            <td>{product.returned} {product.productId.unit}</td>
                            <td>
                              <Badge bg={available > 0 ? 'success' : 'danger'}>
                                {available > 0 ? 'In Stock' : 'Out of Stock'}
                              </Badge>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </Table>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Today's Returns */}
          <Row className="mt-4">
            <Col>
              <Card>
                <Card.Header className="bg-success text-white">
                  <h5 className="mb-0">Today's Returns</h5>
                </Card.Header>
                <Card.Body>
                  <Table responsive hover>
                    <thead>
                      <tr>
                        <th>Time</th>
                        <th>Customer</th>
                        <th>Product</th>
                        <th>Quantity</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {todayReturns.map(returnItem => (
                        <tr key={returnItem._id}>
                          <td>{new Date(returnItem.createdAt).toLocaleTimeString()}</td>
                          <td>{returnItem.customer?.shopName || 'N/A'}</td>
                          <td>{returnItem.product.name}</td>
                          <td>{returnItem.quantity} {returnItem.product.unit}</td>
                          <td>
                            <Button
                              variant="outline-primary"
                              size="sm"
                              onClick={() => window.open(`/api/returns/return-note/${returnItem._id}`, '_blank')}
                            >
                              View Return Note
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      </div>

      {/* Confirmation Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Return</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Are you sure you want to record this return?</p>
          <ul>
            <li>Customer: {selectedCustomer?.shopName}</li>
            <li>Product: {truckLoad.products.find(p => p.productId._id === selectedProduct)?.productId.name}</li>
            <li>Quantity: {returnQuantity}</li>
          </ul>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSubmit}>
            Confirm
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default ProductReturnsPage; 