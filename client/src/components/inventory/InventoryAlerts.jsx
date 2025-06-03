import React, { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../../context/auth/AuthContext';
import axios from 'axios';

const InventoryAlerts = () => {
  const [lowStockItems, setLowStockItems] = useState([]);
  const [expiringItems, setExpiringItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    const fetchAlertData = async () => {
      try {
        setLoading(true);
        const [lowStockResponse, expiringResponse] = await Promise.all([
          axios.get('/api/products/low-stock'),
          axios.get('/api/products/expiring-soon')
        ]);
        
        setLowStockItems(lowStockResponse.data);
        setExpiringItems(expiringResponse.data);
        setError(null);
      } catch (err) {
        setError('Failed to load inventory alerts');
        console.error('Error fetching inventory alerts:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAlertData();
  }, []);

  const getSeverityClass = (item, type) => {
    if (type === 'stock') {
      const percentage = (item.quantity / item.reorderLevel) * 100;
      if (percentage <= 20) return 'alert-critical';
      if (percentage <= 35) return 'alert-danger';
      return 'alert-warning';
    } else {
      // For expiring items
      const daysUntilExpiry = Math.ceil(
        (new Date(item.expirationDate) - new Date()) / (1000 * 60 * 60 * 24)
      );
      if (daysUntilExpiry <= 3) return 'alert-danger';
      return 'alert-warning';
    }
  };

  const getDaysUntilExpiry = (date) => {
    const days = Math.ceil(
      (new Date(date) - new Date()) / (1000 * 60 * 60 * 24)
    );
    return days;
  };

  const isAuthorizedToReorder = () => {
    return user && ['admin', 'warehouse_manager'].includes(user.role);
  };

  if (loading) {
    return <div className="alert-loading">Loading inventory alerts...</div>;
  }

  return (
    <div className="inventory-alerts">
      <h2 className="alerts-title">Inventory Alerts</h2>
      
      <div className="alerts-section">
        <h3>Low Stock Items</h3>
        {lowStockItems.length === 0 ? (
          <div className="no-alerts">No low stock items at this time.</div>
        ) : (
          <div className="alerts-list">
            {lowStockItems.map(item => (
              <div 
                key={item._id} 
                className={`alert-item ${getSeverityClass(item, 'stock')}`}
              >
                <div className="alert-content">
                  <div className="alert-name">{item.name}</div>
                  <div className="alert-info">
                    <span className="alert-quantity">{item.quantity}/{item.reorderLevel}</span>
                    <span className="alert-unit">{item.unit}</span>
                  </div>
                </div>
                {isAuthorizedToReorder() && (
                  <button className="reorder-btn">Reorder</button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
      
      <div className="alerts-section">
        <h3>Expiring Soon</h3>
        {expiringItems.length === 0 ? (
          <div className="no-alerts">No products expiring soon.</div>
        ) : (
          <div className="alerts-list">
            {expiringItems.map(item => (
              <div 
                key={item._id} 
                className={`alert-item ${getSeverityClass(item, 'expiry')}`}
              >
                <div className="alert-content">
                  <div className="alert-name">{item.name}</div>
                  <div className="alert-info">
                    <span className="alert-expiry">
                      Expires in {getDaysUntilExpiry(item.expirationDate)} days
                    </span>
                  </div>
                </div>
                {isAuthorizedToReorder() && (
                  <button className="reorder-btn">Reorder</button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
      
      {error && <div className="alert-error">{error}</div>}
    </div>
  );
};

export default InventoryAlerts; 