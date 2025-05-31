import React, { useState, useEffect } from 'react';
import { Card, Table, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useProduct } from '../../context/product/ProductContext';
import Spinner from '../layout/Spinner';

const LowStockItems = () => {
  const { products, loading, getProducts } = useProduct();
  const [lowStockItems, setLowStockItems] = useState([]);
  
  useEffect(() => {
    // Fetch products if they haven't been fetched yet
    if (products.length === 0) {
      getProducts();
    }
  }, [products.length, getProducts]);

  useEffect(() => {
    // Filter products with low stock (below reorderLevel)
    const filteredItems = products.filter(product => 
      product.quantity <= product.reorderLevel
    ).sort((a, b) => a.quantity - b.quantity);
    
    // Take only the first 5 items for display
    setLowStockItems(filteredItems.slice(0, 5));
  }, [products]);
  
  if (loading && products.length === 0) {
    return <Spinner />;
  }
  
  return (
    <Card className="shadow-sm h-100">
      <Card.Header className="bg-danger text-white">
        <div className="d-flex justify-content-between align-items-center">
          <h5 className="mb-0">Low Stock Alert</h5>
          <i className="fas fa-exclamation-triangle"></i>
        </div>
      </Card.Header>
      <Card.Body>
        {lowStockItems.length > 0 ? (
          <Table striped hover size="sm" className="mb-0">
            <thead>
              <tr>
                <th>Product Name</th>
                <th>Stock</th>
                <th>Reorder Level</th>
              </tr>
            </thead>
            <tbody>
              {lowStockItems.map(item => (
                <tr key={item._id}>
                  <td>{item.name}</td>
                  <td className="text-danger fw-bold">{item.quantity} {item.unit}</td>
                  <td>{item.reorderLevel} {item.unit}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        ) : (
          <p className="text-center py-3">No low stock items to display</p>
        )}
      </Card.Body>
      <Card.Footer className="bg-white">
        <Link to="/inventory" className="btn btn-sm btn-outline-secondary d-block">
          View All Inventory
        </Link>
      </Card.Footer>
    </Card>
  );
};

export default LowStockItems; 