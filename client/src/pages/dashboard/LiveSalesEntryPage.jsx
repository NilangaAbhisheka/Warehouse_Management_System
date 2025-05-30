import React, { useState, useEffect, useContext } from 'react';
import { Container, Row, Col, Card, Table, Form, Button, Alert, Spinner, Badge, Modal } from 'react-bootstrap';
import { AuthContext } from '../../context/auth/AuthContext';
import SalesRepSidebar from '../../components/layout/SalesRepSidebar';
import CustomerSelect from '../../components/CustomerSelect';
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
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [todaySales, setTodaySales] = useState([]);
  const [generatingInvoice, setGeneratingInvoice] = useState(false);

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
    
    if (!selectedCustomer) {
      setError('Please select a customer');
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
        quantity: quantity,
        customerId: selectedCustomer._id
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
      
      // Generate invoice
      setGeneratingInvoice(true);
      try {
        const invoiceResponse = await axios.post('/api/sales/generate-invoice', {
          saleId: response.data._id
        });
        
        // Open invoice in new tab
        window.open(invoiceResponse.data.filePath, '_blank');
      } catch (invoiceError) {
        console.error('Error generating invoice:', invoiceError);
      }
      setGeneratingInvoice(false);
      
      // Reset form
      setSelectedProduct('');
      setQuantitySold(1);
      setSelectedCustomer(null);
      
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
    
    if (!selectedCustomer) {
      setError('Please select a customer');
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
                      <Button 
                        variant="success" 
                        type="submit"
                        disabled={generatingInvoice}
                      >
                        {generatingInvoice ? (
                          <>
                            <Spinner
                              as="span"
                              animation="border"
                              size="sm"
                              role="status"
                              aria-hidden="true"
                              className="me-2"
                            />
                            Generating Invoice...
                          </>
                        ) : (
                          'Record Sale'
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

          {/* Today's Sales */}
          <Row className="mt-4">
            <Col>
              <Card>
                <Card.Header className="bg-success text-white">
                  <h5 className="mb-0">Today's Sales</h5>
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
                      {todaySales.map(sale => (
                        <tr key={sale._id}>
                          <td>{new Date(sale.createdAt).toLocaleTimeString()}</td>
                          <td>{sale.customer?.shopName || 'N/A'}</td>
                          <td>{sale.product.name}</td>
                          <td>{sale.quantity} {sale.product.unit}</td>
                          <td>
                            <Button
                              variant="outline-primary"
                              size="sm"
                              onClick={() => window.open(`/api/sales/invoice/${sale._id}`, '_blank')}
                            >
                              View Invoice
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
          <Modal.Title>Confirm Sale</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Are you sure you want to record this sale?</p>
          <ul>
            <li>Customer: {selectedCustomer?.shopName}</li>
            <li>Product: {truckLoad.products.find(p => p.productId._id === selectedProduct)?.productId.name}</li>
            <li>Quantity: {quantitySold}</li>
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

export default LiveSalesEntryPage; 