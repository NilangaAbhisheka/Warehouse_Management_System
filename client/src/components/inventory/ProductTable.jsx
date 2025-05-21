import React from 'react';
import { format } from 'date-fns';

const ProductTable = ({ products, onEdit, onDelete }) => {
  // Check if we have products to display
  if (!products || products.length === 0) {
    return (
      <div className="card">
        <div className="card-body text-center">
          <p className="mb-0">No products found. Add some products to your inventory.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="card-body p-0">
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead className="table-light">
              <tr>
                <th>Product ID</th>
                <th>Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Quantity</th>
                <th>Unit</th>
                <th>Batch #</th>
                <th>Expiration</th>
                <th>Reorder Level</th>
                {(onEdit || onDelete) && <th className="text-center">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product._id}>
                  <td>{product.productId || 'N/A'}</td>
                  <td>{product.name}</td>
                  <td>{product.category}</td>
                  <td>{typeof product.price === 'number' ? `$${product.price.toFixed(2)}` : 'N/A'}</td>
                  <td>
                    <span className={
                      product.quantity <= product.reorderLevel 
                        ? 'text-danger fw-bold' 
                        : product.quantity <= product.reorderLevel * 1.5 
                        ? 'text-warning fw-bold' 
                        : ''
                    }>
                      {product.quantity}
                    </span>
                  </td>
                  <td>{product.unit}</td>
                  <td>{product.batchNumber || 'N/A'}</td>
                  <td>
                    {product.expirationDate 
                      ? format(new Date(product.expirationDate), 'MM/dd/yyyy')
                      : 'N/A'
                    }
                  </td>
                  <td>{product.reorderLevel}</td>
                  {(onEdit || onDelete) && (
                    <td className="text-center">
                      <div className="btn-group" role="group">
                        {onEdit && (
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-primary"
                            onClick={() => onEdit(product)}
                          >
                            Edit
                          </button>
                        )}
                        {onDelete && (
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => onDelete(product._id)}
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ProductTable; 