import React, { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../../context/auth/AuthContext';
import axios from 'axios';

const TruckAssignment = () => {
  const [trucks, setTrucks] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [salesReps, setSalesReps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notification, setNotification] = useState(null);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedTruck, setSelectedTruck] = useState(null);
  const [formData, setFormData] = useState({
    salesRepId: '',
    routeId: '',
    date: new Date().toISOString().split('T')[0]
  });

  const { user } = useContext(AuthContext);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [trucksResponse, routesResponse, salesRepsResponse] = await Promise.all([
          axios.get('/api/trucks'),
          axios.get('/api/routes'),
          axios.get('/api/users/sales-reps')
        ]);
        
        setTrucks(trucksResponse.data);
        setRoutes(routesResponse.data);
        setSalesReps(salesRepsResponse.data);
        setError(null);
      } catch (err) {
        setError('Failed to load assignment data');
        console.error('Error fetching truck assignment data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const openAssignModal = (truck) => {
    console.log('Opening modal for truck:', truck);
    setSelectedTruck(truck);
    setShowAssignModal(true);
    setFormData({
      salesRepId: '',
      routeId: '',
      date: new Date().toISOString().split('T')[0]
    });
  };

  const closeAssignModal = () => {
    setShowAssignModal(false);
    setSelectedTruck(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.salesRepId || !formData.routeId) {
      setNotification({
        type: 'error',
        message: 'Please select both a sales representative and a route'
      });
      return;
    }
    
    try {
      const response = await axios.post('/api/truck-loads', {
        truckId: selectedTruck._id,
        salesRepId: formData.salesRepId,
        routeId: formData.routeId,
        date: formData.date
      });
      
      setNotification({
        type: 'success',
        message: 'Truck assigned successfully'
      });
      
      // Refresh truck data to show updated status
      const updatedTrucksResponse = await axios.get('/api/trucks');
      setTrucks(updatedTrucksResponse.data);
      
      // Close the modal
      closeAssignModal();
    } catch (err) {
      setNotification({
        type: 'error',
        message: err.response?.data?.message || 'Failed to assign truck'
      });
    }
  };

  if (loading) {
    return <div className="loading">Loading truck assignments...</div>;
  }

  return (
    <div className="truck-assignment-container">
      <h2>Truck Assignments</h2>
      
      {notification && (
        <div className={`notification ${notification.type}`}>
          {notification.message}
          <button 
            className="notification-close" 
            onClick={() => setNotification(null)}
          >
            &times;
          </button>
        </div>
      )}
      
      <div className="trucks-list">
        {trucks.length === 0 ? (
          <div className="no-trucks">No trucks available.</div>
        ) : (
          <div className="truck-cards">
            {trucks.map(truck => (
              <div key={truck._id} className={`truck-card ${truck.status}`}>
                <div className="truck-header">
                  <h3>{truck.name}</h3>
                  <span className="license-plate">{truck.licensePlate}</span>
                </div>
                <div className="truck-details">
                  <div>
                    <strong>Capacity:</strong> {truck.capacity} kg
                  </div>
                  <div>
                    <strong>Status:</strong> {truck.status}
                  </div>
                </div>
                <div className="truck-actions">
                  {truck.status === 'available' && (
                    <button 
                      className="assign-button"
                      onClick={() => openAssignModal(truck)}
                      data-testid="assign-button"
                    >
                      Assign
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      
      {showAssignModal && selectedTruck && (
        <div className="modal-overlay" data-testid="truck-modal-overlay">
          <div className="assignment-modal">
            <div className="modal-header">
              <h3 data-testid="modal-title">Assign Truck</h3>
              <button className="close-button" onClick={closeAssignModal}>&times;</button>
            </div>
            <div className="modal-body">
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label htmlFor="truck-name">Truck:</label>
                  <input 
                    type="text" 
                    id="truck-name" 
                    value={selectedTruck.name} 
                    disabled 
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="sales-rep">Sales Representative:</label>
                  <select 
                    id="sales-rep" 
                    name="salesRepId" 
                    value={formData.salesRepId}
                    onChange={handleInputChange}
                    data-testid="sales-rep-select"
                  >
                    <option value="">Select Sales Representative</option>
                    {salesReps.map(rep => (
                      <option key={rep._id} value={rep._id}>
                        {rep.name}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="form-group">
                  <label htmlFor="route">Route:</label>
                  <select 
                    id="route" 
                    name="routeId" 
                    value={formData.routeId}
                    onChange={handleInputChange}
                    data-testid="route-select"
                  >
                    <option value="">Select Route</option>
                    {routes.map(route => (
                      <option key={route._id} value={route._id}>
                        {route.name}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="form-group">
                  <label htmlFor="date">Date:</label>
                  <input 
                    type="date" 
                    id="date" 
                    name="date"
                    value={formData.date}
                    onChange={handleInputChange}
                  />
                </div>
                
                <div className="modal-actions">
                  <button type="button" onClick={closeAssignModal}>Cancel</button>
                  <button type="submit" className="save-button">Save Assignment</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TruckAssignment; 