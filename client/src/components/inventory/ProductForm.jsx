import React, { useState, useEffect } from 'react';
import { useProduct } from '../../context/product/ProductContext';

const ProductForm = ({ product, onClose, setAlertMsg }) => {
  const { createProduct, updateProduct } = useProduct();
  const [formData, setFormData] = useState({
    productId: '',
    name: '',
    category: '',
    price: '',
    quantity: '',
    unit: 'pcs',
    batchNumber: '',
    expirationDate: '',
    reorderLevel: '0'
  });

  // If product is provided, populate the form (for editing)
  useEffect(() => {
    if (product) {
      setFormData({
        productId: product.productId || '',
        name: product.name || '',
        category: product.category || '',
        price: product.price ? product.price.toString() : '',
        quantity: product.quantity.toString() || '',
        unit: product.unit || 'pcs',
        batchNumber: product.batchNumber || '',
        expirationDate: product.expirationDate 
          ? new Date(product.expirationDate).toISOString().split('T')[0] 
          : '',
        reorderLevel: product.reorderLevel.toString() || '0'
      });
    }
  }, [product]);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate form
    if (!formData.productId || !formData.name || !formData.category || formData.quantity === '' || formData.price === '') {
      setAlertMsg({
        type: 'danger',
        text: 'Please fill in all required fields'
      });
      return;
    }

    // Convert string values to appropriate types
    const productData = {
      ...formData,
      price: parseFloat(formData.price),
      quantity: parseInt(formData.quantity, 10),
      reorderLevel: parseInt(formData.reorderLevel, 10)
    };

    try {
      let response;
      
      if (product) {
        // Update existing product
        response = await updateProduct(product._id, productData);
      } else {
        // Create new product
        response = await createProduct(productData);
      }

      if (response.success) {
        // Show success message
        setAlertMsg({
          type: 'success',
          text: `Product ${product ? 'updated' : 'added'} successfully`
        });
        
        // Close the modal and refresh data
        onClose(true);
      } else {
        // Show error message
        setAlertMsg({
          type: 'danger',
          text: response.error || `Failed to ${product ? 'update' : 'add'} product`
        });
      }
    } catch (err) {
      console.error('Error submitting form:', err);
      setAlertMsg({
        type: 'danger',
        text: `Error: ${err.message}`
      });
    }
  };

  return (
    <div className="modal" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-lg">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">
              {product ? 'Edit Product' : 'Add New Product'}
            </h5>
            <button 
              type="button" 
              className="btn-close" 
              onClick={() => onClose(false)}
              aria-label="Close"
            ></button>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="modal-body">
              <div className="row g-3">
                {/* Product ID */}
                <div className="col-md-6">
                  <label htmlFor="productId" className="form-label">Product ID*</label>
                  <input
                    type="text"
                    className="form-control"
                    id="productId"
                    name="productId"
                    value={formData.productId}
                    onChange={handleChange}
                    required
                    disabled={product ? true : false} // Disable editing of product ID for existing products
                  />
                </div>
                
                {/* Product Name */}
                <div className="col-md-6">
                  <label htmlFor="name" className="form-label">Product Name*</label>
                  <input
                    type="text"
                    className="form-control"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>
                
                {/* Category */}
                <div className="col-md-6">
                  <label htmlFor="category" className="form-label">Category*</label>
                  <select
                    className="form-select"
                    id="category"
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select a category</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Food">Food</option>
                    <option value="Clothing">Clothing</option>
                    <option value="Office Supplies">Office Supplies</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                
                {/* Price */}
                <div className="col-md-6">
                  <label htmlFor="price" className="form-label">Price ($)*</label>
                  <input
                    type="number"
                    className="form-control"
                    id="price"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                    required
                  />
                </div>
                
                {/* Quantity */}
                <div className="col-md-6">
                  <label htmlFor="quantity" className="form-label">Quantity*</label>
                  <input
                    type="number"
                    className="form-control"
                    id="quantity"
                    name="quantity"
                    value={formData.quantity}
                    onChange={handleChange}
                    min="0"
                    required
                  />
                </div>
                
                {/* Unit */}
                <div className="col-md-6">
                  <label htmlFor="unit" className="form-label">Unit</label>
                  <select
                    className="form-select"
                    id="unit"
                    name="unit"
                    value={formData.unit}
                    onChange={handleChange}
                  >
                    <option value="pcs">pcs</option>
                    <option value="kg">kg</option>
                    <option value="g">g</option>
                    <option value="l">l</option>
                    <option value="ml">ml</option>
                    <option value="box">box</option>
                    <option value="carton">carton</option>
                    <option value="pallet">pallet</option>
                  </select>
                </div>
                
                {/* Batch Number */}
                <div className="col-md-6">
                  <label htmlFor="batchNumber" className="form-label">Batch Number</label>
                  <input
                    type="text"
                    className="form-control"
                    id="batchNumber"
                    name="batchNumber"
                    value={formData.batchNumber}
                    onChange={handleChange}
                  />
                </div>
                
                {/* Expiration Date */}
                <div className="col-md-6">
                  <label htmlFor="expirationDate" className="form-label">Expiration Date</label>
                  <input
                    type="date"
                    className="form-control"
                    id="expirationDate"
                    name="expirationDate"
                    value={formData.expirationDate}
                    onChange={handleChange}
                  />
                </div>
                
                {/* Reorder Level */}
                <div className="col-md-6">
                  <label htmlFor="reorderLevel" className="form-label">Reorder Level</label>
                  <input
                    type="number"
                    className="form-control"
                    id="reorderLevel"
                    name="reorderLevel"
                    value={formData.reorderLevel}
                    onChange={handleChange}
                    min="0"
                  />
                  <div className="form-text">Minimum stock level before reordering</div>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button 
                type="button" 
                className="btn btn-secondary" 
                onClick={() => onClose(false)}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {product ? 'Update Product' : 'Add Product'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProductForm; 