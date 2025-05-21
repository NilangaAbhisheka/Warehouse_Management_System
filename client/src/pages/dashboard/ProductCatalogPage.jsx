import React, { useState, useEffect } from 'react';
import { useProduct } from '../../context/product/ProductContext';
import { Container, Row, Col, Card, Form, InputGroup, Button, Badge } from 'react-bootstrap';
import Spinner from '../../components/layout/Spinner';
import Alert from '../../components/layout/Alert';
import { format } from 'date-fns';

const ProductCatalogPage = () => {
  const { products, loading, error, pagination, getProducts } = useProduct();
  
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('');
  const [filteredProducts, setFilteredProducts] = useState([]);

  // Load products on component mount
  useEffect(() => {
    getProducts(1, 100); // Get all products (with a high limit)
  }, []);

  // Filter products based on search term and category
  useEffect(() => {
    if (products && products.length > 0) {
      let filtered = [...products];
      
      if (searchTerm) {
        filtered = filtered.filter(
          product => 
            product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            product.productId.toLowerCase().includes(searchTerm.toLowerCase()) ||
            product.category.toLowerCase().includes(searchTerm.toLowerCase())
        );
      }
      
      if (category) {
        filtered = filtered.filter(product => product.category === category);
      }
      
      setFilteredProducts(filtered);
    } else {
      setFilteredProducts([]);
    }
  }, [products, searchTerm, category]);

  // Handle search
  const handleSearch = (e) => {
    e.preventDefault();
    // Filter is handled by the useEffect above
  };

  // Reset filters
  const resetFilters = () => {
    setSearchTerm('');
    setCategory('');
  };

  // Show spinner if loading
  if (loading && products.length === 0) {
    return <Spinner />;
  }

  // Get unique categories from products
  const categories = products.length > 0 
    ? [...new Set(products.map(product => product.category))]
    : [];

  return (
    <Container>
      <Row className="mb-4">
        <Col>
          <h1>Product Catalog</h1>
          <p className="lead">Browse available products</p>
        </Col>
      </Row>

      {error && <Alert type="danger" message={error} />}

      <Row className="mb-4">
        <Col>
          <Card>
            <Card.Body>
              <Form onSubmit={handleSearch}>
                <Row className="g-3">
                  <Col md={5}>
                    <Form.Group>
                      <InputGroup>
                        <Form.Control
                          type="text"
                          placeholder="Search products..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                        />
                      </InputGroup>
                    </Form.Group>
                  </Col>
                  <Col md={5}>
                    <Form.Group>
                      <Form.Select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                      >
                        <option value="">All Categories</option>
                        {categories.map(cat => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </Form.Select>
                    </Form.Group>
                  </Col>
                  <Col md={2}>
                    <Button variant="secondary" onClick={resetFilters} className="w-100">
                      Reset Filters
                    </Button>
                  </Col>
                </Row>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row>
        {filteredProducts.length === 0 ? (
          <Col className="text-center py-5">
            <h3>No products found</h3>
            <p>Try adjusting your search criteria</p>
          </Col>
        ) : (
          filteredProducts.map(product => (
            <Col lg={4} md={6} className="mb-4" key={product._id}>
              <Card className="h-100 product-card">
                <Card.Body>
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <Badge bg="secondary">{product.category}</Badge>
                    <h5 className="text-primary mb-0">
                      {typeof product.price === 'number' ? `$${product.price.toFixed(2)}` : 'N/A'}
                    </h5>
                  </div>
                  <Card.Title>{product.name}</Card.Title>
                  <Card.Subtitle className="mb-2 text-muted small">ID: {product.productId || 'N/A'}</Card.Subtitle>
                  
                  <hr />
                  
                  <div className="product-details">
                    <div className="d-flex justify-content-between">
                      <span>Quantity:</span>
                      <span className={
                        product.quantity <= product.reorderLevel 
                          ? 'text-danger fw-bold' 
                          : product.quantity <= product.reorderLevel * 1.5 
                          ? 'text-warning fw-bold' 
                          : ''
                      }>
                        {product.quantity} {product.unit}
                      </span>
                    </div>
                    
                    {product.batchNumber && (
                      <div className="d-flex justify-content-between">
                        <span>Batch #:</span>
                        <span>{product.batchNumber}</span>
                      </div>
                    )}
                    
                    {product.expirationDate && (
                      <div className="d-flex justify-content-between">
                        <span>Expires:</span>
                        <span>{format(new Date(product.expirationDate), 'MM/dd/yyyy')}</span>
                      </div>
                    )}
                  </div>
                </Card.Body>
                <Card.Footer>
                  <Button variant="outline-primary" className="w-100">
                    Add to Order
                  </Button>
                </Card.Footer>
              </Card>
            </Col>
          ))
        )}
      </Row>
    </Container>
  );
};

export default ProductCatalogPage; 