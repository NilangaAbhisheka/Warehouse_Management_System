import React, { useState, useEffect, useContext } from 'react';
import { Container, Row, Col, Card, Table, Form, Button, Alert, Spinner, Badge, Modal } from 'react-bootstrap';
import { AuthContext } from '../../context/auth/AuthContext';
import SalesRepSidebar from '../../components/layout/SalesRepSidebar';
import CustomerSelect from '../../components/CustomerSelect';
import axios from '../../utils/axios';
import { downloadInvoice } from '../../services/salesService';
import './ManagerDashboard.css';

const LiveSalesEntryPage = () => {
  const { user } = useContext(AuthContext);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [truckLoad, setTruckLoad] = useState(null);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [productQuantities, setProductQuantities] = useState({});
  const [showModal, setShowModal] = useState(false);
  const [todaySales, setTodaySales] = useState([]);
  const [generatingInvoice, setGeneratingInvoice] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Fetch truck load and today's sales data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Fetch today's assignment (truck load)
        const assignmentRes = await axios.get('/api/sales/today-assignment');
        console.log('Truck load data:', assignmentRes.data);
        
        if (assignmentRes.data.truckLoad) {
          setTruckLoad(assignmentRes.data.truckLoad);
        } else {
          setError('No active truck load found for today');
        }
        
        // Fetch today's sales entries
        const salesRes = await axios.get('/api/sales/entries/today');
        setTodaySales(salesRes.data);
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching data:', err);
        setError(err.response?.data?.msg || 'Error fetching data. Please try again.');
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Handle quantity change for a product
  const handleQuantityChange = (productId, quantity) => {
    // Find the product in truck load to ensure we're using the correct ID
    const product = truckLoad.products.find(p => p.productId._id === productId);
    if (!product) {
      console.error('Product not found in truck load:', productId);
      return;
    }

    setProductQuantities(prev => ({
      ...prev,
      [productId]: quantity === '' ? '' : parseInt(quantity) || 0
    }));
  };

  // Filter products based on search term
  const filteredProducts = truckLoad?.products.filter(product => 
    product.productId.name.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  // Calculate total amount for selected products
  const calculateTotal = () => {
    return Object.entries(productQuantities).reduce((total, [productId, quantity]) => {
      const product = truckLoad?.products.find(p => p.productId._id === productId);
      if (product && quantity > 0) {
        return total + (product.productId.price * quantity);
      }
      return total;
    }, 0);
  };

  // Handle form submission for bulk sales entry
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate inputs
    if (!selectedCustomer) {
      setError('Please select a customer');
      return;
    }

    // Log truck load details
    console.log('Truck Load Details:', {
      id: truckLoad._id,
      products: truckLoad.products.map(p => ({
        id: p.productId._id.toString(),
        name: p.productId.name,
        quantity: p.quantity
      }))
    });
    
    // Log current product quantities
    console.log('Product Quantities:', Object.entries(productQuantities).map(([id, qty]) => ({
      id,
      quantity: qty
    })));
    
    // Filter out products with zero or invalid quantities and map to correct format
    const entries = Object.entries(productQuantities)
      .filter(([_, quantity]) => quantity > 0)
      .map(([productId, quantity]) => {
        // Find the product in truck load to get the correct product ID
        const product = truckLoad.products.find(p => p.productId._id.toString() === productId.toString());
        if (!product) {
          console.error('Product not found in truck load:', {
            requestedId: productId,
            availableIds: truckLoad.products.map(p => p.productId._id.toString())
          });
          return null;
        }
        return {
          productId: product.productId._id.toString(),
          quantity: parseInt(quantity)
        };
      })
      .filter(entry => entry !== null);

    console.log('Processed Entries:', entries);

    if (entries.length === 0) {
      setError('Please select at least one product with quantity');
      return;
    }

    // Validate products against truck load
    const invalidProducts = entries.filter(entry => {
      const product = truckLoad.products.find(p => p.productId._id.toString() === entry.productId.toString());
      return !product || product.quantity < entry.quantity;
    });

    if (invalidProducts.length > 0) {
      const productNames = invalidProducts.map(entry => {
        const product = truckLoad.products.find(p => p.productId._id.toString() === entry.productId.toString());
        return product ? product.productId.name : entry.productId;
      }).join(', ');
      
      setError(`Invalid quantities for products: ${productNames}`);
      return;
    }
    
    try {
      setError(null);
      const requestData = {
        customerId: selectedCustomer._id,
        entries
      };
      console.log('Submitting sales with data:', requestData);

      // Submit bulk sales entry to API
      const response = await axios.post('/api/sales/entries/bulk', requestData);
      
      console.log('Sales submission response:', response.data);
      
      // Update local state
      setTruckLoad(prevTruckLoad => {
        const updatedProducts = prevTruckLoad.products.map(p => {
          const quantity = productQuantities[p.productId._id.toString()] || 0;
          if (quantity > 0) {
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
      
      // Add new sales to today's sales
      setTodaySales(prevSales => [...response.data.entries, ...prevSales]);
      
      // Generate invoice
      setGeneratingInvoice(true);
      try {
        // Download invoice instead of opening in new tab
        await downloadInvoice(response.data.invoiceGroup.invoiceNumber);
      } catch (invoiceError) {
        console.error('Error generating invoice:', invoiceError);
      }
      setGeneratingInvoice(false);
      
      // Reset form
      setProductQuantities({});
      setSelectedCustomer(null);
      setShowModal(false);
      
      // Show success message
      setSuccess('Sales recorded successfully!');
      setTimeout(() => setSuccess(null), 3000);
      
    } catch (err) {
      console.error('Error submitting sales:', err);
      console.error('Error details:', {
        message: err.message,
        response: err.response?.data,
        status: err.response?.status,
        requestData: {
          customerId: selectedCustomer._id,
          entries
        }
      });
      setError(err.response?.data?.msg || 'Failed to record sales. Please try again.');
    }
  };

  // Open confirmation modal
  const confirmSale = (e) => {
    e.preventDefault();
    
    if (!selectedCustomer) {
      setError('Please select a customer');
      return;
    }
    
    const entries = Object.entries(productQuantities)
      .filter(([_, quantity]) => quantity > 0);
    
    if (entries.length === 0) {
      setError('Please select at least one product with quantity');
      return;
    }
    
    // Validate quantities against available stock
    const invalidProducts = entries.filter(([productId, quantity]) => {
      const product = truckLoad.products.find(p => p.productId._id === productId);
      return product.quantity < quantity;
    });
    
    if (invalidProducts.length > 0) {
      const productNames = invalidProducts.map(([productId]) => {
        const product = truckLoad.products.find(p => p.productId._id === productId);
        return product.productId.name;
      }).join(', ');
      
      setError(`Not enough inventory for: ${productNames}`);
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
  if (!truckLoad) {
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
                {error || 'You need to start the sales day first before recording sales. Please go to the dashboard and click the "Start Sales Day" button.'}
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
                  <Form.Group className="mb-3">
                    <Form.Control
                      type="text"
                      placeholder="Search products..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </Form.Group>
                  <Table responsive hover>
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Available</th>
                        <th>Unit Price</th>
                        <th>Quantity</th>
                        <th>Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredProducts.map(product => {
                        const available = product.quantity - product.sold - product.returned;
                        const quantity = productQuantities[product.productId._id] || 0;
                        const total = quantity * product.productId.price;
                        
                        return (
                          <tr key={product.productId._id}>
                            <td>{product.productId.name}</td>
                            <td>{available} {product.productId.unit}</td>
                            <td>${product.productId.price.toFixed(2)}</td>
                            <td>
                              <Form.Control
                                type="number"
                                min="0"
                                max={available}
                                value={quantity}
                                onChange={(e) => handleQuantityChange(product.productId._id, e.target.value)}
                                disabled={available === 0}
                              />
                            </td>
                            <td>${total.toFixed(2)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot>
                      <tr>
                        <td colSpan="4" className="text-end"><strong>Grand Total:</strong></td>
                        <td><strong>${calculateTotal().toFixed(2)}</strong></td>
                      </tr>
                    </tfoot>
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
                        <th>Invoice</th>
                        <th>Products</th>
                        <th>Total</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {todaySales.map(sale => (
                        <tr key={sale._id}>
                          <td>{new Date(sale.createdAt).toLocaleTimeString()}</td>
                          <td>{sale.customerId?.shopName || 'N/A'}</td>
                          <td>{sale.invoiceId}</td>
                          <td>
                            {sale.product?.name} ({sale.quantity} {sale.product?.unit})
                          </td>
                          <td>${sale.totalPrice.toFixed(2)}</td>
                          <td>
                            <Button
                              variant="outline-primary"
                              size="sm"
                              onClick={() => downloadInvoice(sale.invoiceId)}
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
            <li>Products:</li>
            <ul>
              {Object.entries(productQuantities)
                .filter(([_, quantity]) => quantity > 0)
                .map(([productId, quantity]) => {
                  const product = truckLoad.products.find(p => p.productId._id === productId);
                  return (
                    <li key={productId}>
                      {product.productId.name}: {quantity} {product.productId.unit}
                      (${(product.productId.price * quantity).toFixed(2)})
                    </li>
                  );
                })}
            </ul>
            <li>Total Amount: ${calculateTotal().toFixed(2)}</li>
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