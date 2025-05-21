import React, { useState, useEffect } from 'react';
import { useProduct } from '../../context/product/ProductContext';
import { useAuth } from '../../context/auth/AuthContext';
import ProductForm from '../../components/inventory/ProductForm';
import ProductTable from '../../components/inventory/ProductTable';
import Spinner from '../../components/layout/Spinner';
import Alert from '../../components/layout/Alert';

const InventoryPage = () => {
  const { user } = useAuth();
  const { 
    products, 
    loading, 
    error, 
    pagination, 
    getProducts, 
    deleteProduct, 
    clearErrors 
  } = useProduct();
  
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [currentProduct, setCurrentProduct] = useState(null);
  const [alertMsg, setAlertMsg] = useState(null);

  // Load products on component mount
  useEffect(() => {
    getProducts(currentPage, 10, searchTerm, category);
    // eslint-disable-next-line
  }, [currentPage, searchTerm, category]);
  
  // Handle search form submission
  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1); // Reset to first page when searching
    getProducts(1, 10, searchTerm, category);
  };

  // Handle page change
  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  // Open modal for adding a new product
  const handleAddClick = () => {
    setCurrentProduct(null);
    setShowAddModal(true);
  };

  // Open modal for editing a product
  const handleEditClick = (product) => {
    setCurrentProduct(product);
    setShowAddModal(true);
  };

  // Handle product deletion with confirmation
  const handleDeleteClick = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      const res = await deleteProduct(id);
      if (res.success) {
        setAlertMsg({
          type: 'success',
          text: 'Product deleted successfully'
        });
        // Refresh products
        getProducts(currentPage, 10, searchTerm, category);
      } else {
        setAlertMsg({
          type: 'danger',
          text: res.error || 'Failed to delete product'
        });
      }
      
      // Clear alert after 3 seconds
      setTimeout(() => setAlertMsg(null), 3000);
    }
  };

  // Handle modal close
  const handleModalClose = (refresh = false) => {
    setShowAddModal(false);
    setCurrentProduct(null);
    if (refresh) {
      getProducts(currentPage, 10, searchTerm, category);
    }
  };

  // Clear any errors when component unmounts
  useEffect(() => {
    return () => {
      clearErrors();
    };
    // eslint-disable-next-line
  }, []);

  // Show spinner if loading
  if (loading && products.length === 0) {
    return <Spinner />;
  }

  // Check if user can modify products (admin, owner, warehouse_manager)
  const canModifyProducts = user && ['admin', 'owner', 'warehouse_manager'].includes(user.role);

  return (
    <div className="inventory-page">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Inventory Management</h1>
        {canModifyProducts && (
          <button 
            className="btn btn-primary" 
            onClick={handleAddClick}
          >
            Add New Product
          </button>
        )}
      </div>

      {alertMsg && <Alert type={alertMsg.type} message={alertMsg.text} />}

      {error && <Alert type="danger" message={error} />}

      <div className="card mb-4">
        <div className="card-body">
          <form onSubmit={handleSearch} className="row g-3">
            <div className="col-md-6">
              <input
                type="text"
                className="form-control"
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="col-md-4">
              <select 
                className="form-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="">All Categories</option>
                <option value="Electronics">Electronics</option>
                <option value="Food">Food</option>
                <option value="Clothing">Clothing</option>
                <option value="Office Supplies">Office Supplies</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="col-md-2">
              <button type="submit" className="btn btn-secondary w-100">Search</button>
            </div>
          </form>
        </div>
      </div>

      <ProductTable 
        products={products} 
        onEdit={canModifyProducts ? handleEditClick : null} 
        onDelete={canModifyProducts ? handleDeleteClick : null} 
      />

      {/* Pagination controls */}
      {pagination && pagination.pages > 1 && (
        <nav className="mt-4">
          <ul className="pagination justify-content-center">
            {Array.from({ length: pagination.pages }, (_, i) => (
              <li 
                key={i + 1} 
                className={`page-item ${currentPage === i + 1 ? 'active' : ''}`}
              >
                <button
                  className="page-link"
                  onClick={() => handlePageChange(i + 1)}
                >
                  {i + 1}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {/* Modal for adding/editing products */}
      {showAddModal && (
        <ProductForm 
          product={currentProduct} 
          onClose={handleModalClose} 
          setAlertMsg={setAlertMsg}
        />
      )}
    </div>
  );
};

export default InventoryPage; 