import React, { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../../context/auth/AuthContext';
import RouteMap from '../../components/inventory/RouteMap';
import axios from 'axios';

const RoutePlanner = () => {
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notification, setNotification] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    startAddress: '',
    endAddress: '',
    waypoints: []
  });
  const [validationErrors, setValidationErrors] = useState({});
  const [selectedRoute, setSelectedRoute] = useState(null);

  const { user } = useContext(AuthContext);

  useEffect(() => {
    const fetchRoutes = async () => {
      try {
        setLoading(true);
        const response = await axios.get('/api/routes');
        setRoutes(response.data);
        setError(null);
      } catch (err) {
        setError('Failed to load routes');
        console.error('Error fetching routes:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchRoutes();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.name.trim()) {
      errors.name = 'Route name is required';
    }
    if (!formData.startAddress.trim()) {
      errors.startAddress = 'Start address is required';
    }
    if (!formData.endAddress.trim()) {
      errors.endAddress = 'End address is required';
    }
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    try {
      const response = await axios.post('/api/routes', formData);
      
      setNotification({
        type: 'success',
        message: 'Route created successfully'
      });
      
      // Add the new route to the routes list
      setRoutes([...routes, response.data]);
      
      // Reset form and close it
      setFormData({
        name: '',
        startAddress: '',
        endAddress: '',
        waypoints: []
      });
      setShowForm(false);
    } catch (err) {
      setNotification({
        type: 'error',
        message: err.response?.data?.message || 'Failed to create route'
      });
    }
  };

  const handleAddWaypoint = () => {
    setFormData({
      ...formData,
      waypoints: [...formData.waypoints, { address: '' }]
    });
  };

  const handleRemoveWaypoint = (index) => {
    const updatedWaypoints = [...formData.waypoints];
    updatedWaypoints.splice(index, 1);
    
    setFormData({
      ...formData,
      waypoints: updatedWaypoints
    });
  };

  const handleWaypointChange = (index, value) => {
    const updatedWaypoints = [...formData.waypoints];
    updatedWaypoints[index] = { address: value };
    
    setFormData({
      ...formData,
      waypoints: updatedWaypoints
    });
  };

  const handleSelectRoute = (route) => {
    setSelectedRoute(route);
  };

  if (loading) {
    return <div className="loading">Loading routes...</div>;
  }

  return (
    <div className="route-planner-container" data-testid="route-planner">
      <div className="route-planner-header">
        <h1>Route Planner</h1>
        <button 
          className="create-route-button"
          onClick={() => setShowForm(!showForm)}
          data-testid="create-route-button"
        >
          {showForm ? 'Cancel' : 'Create New Route'}
        </button>
      </div>
      
      {notification && (
        <div className={`notification ${notification.type}`} data-testid="notification">
          {notification.message}
          <button 
            className="notification-close" 
            onClick={() => setNotification(null)}
          >
            &times;
          </button>
        </div>
      )}
      
      {showForm && (
        <div className="route-form-container" data-testid="route-form">
          <h2>Add New Route</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="name">Route Name:</label>
              <input 
                type="text" 
                id="name" 
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                aria-label="Route Name"
              />
              {validationErrors.name && (
                <div className="error-message">{validationErrors.name}</div>
              )}
            </div>
            
            <div className="form-group">
              <label htmlFor="startAddress">Start Address:</label>
              <input 
                type="text" 
                id="startAddress" 
                name="startAddress"
                value={formData.startAddress}
                onChange={handleInputChange}
                aria-label="Start Address"
              />
              {validationErrors.startAddress && (
                <div className="error-message">{validationErrors.startAddress}</div>
              )}
            </div>
            
            <div className="form-group">
              <label htmlFor="endAddress">End Address:</label>
              <input 
                type="text" 
                id="endAddress" 
                name="endAddress"
                value={formData.endAddress}
                onChange={handleInputChange}
                aria-label="End Address"
              />
              {validationErrors.endAddress && (
                <div className="error-message">{validationErrors.endAddress}</div>
              )}
            </div>
            
            <div className="waypoints-section">
              <div className="waypoints-header">
                <h3>Waypoints</h3>
                <button 
                  type="button" 
                  className="add-waypoint-button"
                  onClick={handleAddWaypoint}
                  data-testid="add-waypoint-button"
                >
                  Add Waypoint
                </button>
              </div>
              
              {formData.waypoints.map((waypoint, index) => (
                <div key={index} className="waypoint-input">
                  <input 
                    type="text" 
                    value={waypoint.address}
                    onChange={(e) => handleWaypointChange(index, e.target.value)}
                    placeholder={`Waypoint ${index + 1}`}
                  />
                  <button 
                    type="button" 
                    className="remove-waypoint-button"
                    onClick={() => handleRemoveWaypoint(index)}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
            
            <div className="form-actions">
              <button 
                type="submit" 
                className="save-button"
                data-testid="save-route-button"
              >
                Save Route
              </button>
            </div>
          </form>
        </div>
      )}
      
      <div className="routes-container">
        <div className="routes-list">
          <h2>Available Routes</h2>
          {routes.length === 0 ? (
            <div className="no-routes">No routes available.</div>
          ) : (
            <ul className="route-list">
              {routes.map(route => (
                <li 
                  key={route._id} 
                  className={`route-item ${selectedRoute?._id === route._id ? 'selected' : ''}`}
                  onClick={() => handleSelectRoute(route)}
                  data-testid={`route-item-${route._id}`}
                >
                  <div className="route-item-name">{route.name}</div>
                  <div className="route-item-details">
                    <div className="route-stops">
                      <span>{route.waypoints.length} stops</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
        
        <div className="route-details-container">
          {selectedRoute ? (
            <div className="selected-route-details" data-testid="route-details">
              <h2>Route Details</h2>
              <RouteMap route={selectedRoute} waypoints={true} />
            </div>
          ) : (
            <div className="no-route-selected">
              <p>Select a route to view details</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RoutePlanner; 