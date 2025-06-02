import React, { useContext, useState, useEffect } from 'react';
import { AuthContext } from '../../context/auth/AuthContext';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import Sidebar from '../../components/layout/Sidebar';
import LowStockItems from '../../components/dashboard/LowStockItems';
import InventoryChart from '../../components/dashboard/InventoryChart';
import RecentOrders from '../../components/dashboard/RecentOrders';
import axios from 'axios';
import Spinner from '../../components/layout/Spinner';
import './ManagerDashboard.css';

const ManagerDashboard = () => {
  const { user } = useContext(AuthContext);
<<<<<<< HEAD
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
=======
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    totalProducts: 0,
    pendingDeliveries: 0,
    transfersInProgress: 0,
    itemsToReorder: 0
  });
>>>>>>> feature/salesRep_dashboard

  useEffect(() => {
    const fetchWarehouseStats = async () => {
      try {
<<<<<<< HEAD
=======
        setLoading(true);
>>>>>>> feature/salesRep_dashboard
        const response = await axios.get('/api/warehouse/stats');
        setStats(response.data);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching warehouse stats:', err);
        setError('Failed to load warehouse statistics');
        setLoading(false);
      }
    };

    fetchWarehouseStats();
  }, []);
<<<<<<< HEAD
=======

  if (loading) {
    return (
      <div className="dashboard-container">
        <div className="sidebar-container">
          <Sidebar />
        </div>
        <div className="content-container d-flex justify-content-center align-items-center">
          <Spinner />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-container">
        <div className="sidebar-container">
          <Sidebar />
        </div>
        <div className="content-container">
          <Container fluid>
            <div className="alert alert-danger" role="alert">
              {error}
            </div>
          </Container>
        </div>
      </div>
    );
  }
>>>>>>> feature/salesRep_dashboard

  return (
    <div className="dashboard-container">
      <div className="sidebar-container">
        <Sidebar />
      </div>
      <div className="content-container">
        <Container fluid>
          <Row className="mb-4">
            <Col>
              <h1>Warehouse Manager Dashboard</h1>
              <p className="lead">Welcome {user && user.name}</p>
            </Col>
          </Row>

          {/* Quick Action Buttons */}
          <Row className="mb-4">
            <Col md={12}>
              <div className="d-flex flex-wrap gap-2">
                <Link to="/trucks/load" className="btn btn-primary">
                  <i className="fas fa-truck-loading me-2"></i> Load Truck
                </Link>
                <Link to="/trucks/loads" className="btn btn-info">
                  <i className="fas fa-list me-2"></i> View Truck Loads
                </Link>
                <Link to="/trucks/manage" className="btn btn-secondary">
                  <i className="fas fa-truck me-2"></i> Manage Trucks
                </Link>
                <Link to="/routes/manage" className="btn btn-secondary">
                  <i className="fas fa-route me-2"></i> Manage Routes
                </Link>
              </div>
            </Col>
          </Row>

          <Row className="mb-4">
            <Col md={6} lg={8} className="mb-4 mb-md-0">
              <RecentOrders />
            </Col>
            <Col md={6} lg={4}>
              <LowStockItems />
            </Col>
          </Row>

          <Row>
            <Col md={6} className="mb-4">
              <InventoryChart />
            </Col>
            <Col md={6} className="mb-4">
              <div className="dashboard-stats-card h-100">
                <div className="stats-header">
                  <h5>Warehouse Overview</h5>
                  <i className="fas fa-warehouse"></i>
                </div>
                <div className="stats-body">
                  {loading ? (
                    <div className="d-flex justify-content-center align-items-center h-100">
                      <Spinner />
                    </div>
<<<<<<< HEAD
                  ) : error ? (
                    <div className="text-center text-danger">
                      {error}
                    </div>
                  ) : stats ? (
                    <>
                      <div className="stat-item">
                        <div className="stat-icon bg-primary">
                          <i className="fas fa-boxes"></i>
                        </div>
                        <div className="stat-details">
                          <h3>{stats.totalProducts}</h3>
                          <p>Total Products</p>
                        </div>
                      </div>
                      <div className="stat-item">
                        <div className="stat-icon bg-success">
                          <i className="fas fa-truck-loading"></i>
                        </div>
                        <div className="stat-details">
                          <h3>{stats.pendingDeliveries}</h3>
                          <p>Pending Deliveries</p>
                        </div>
                      </div>
                      <div className="stat-item">
                        <div className="stat-icon bg-info">
                          <i className="fas fa-exchange-alt"></i>
                        </div>
                        <div className="stat-details">
                          <h3>{stats.transfersInProgress}</h3>
                          <p>Transfers in Progress</p>
                        </div>
                      </div>
                      <div className="stat-item">
                        <div className="stat-icon bg-warning">
                          <i className="fas fa-exclamation-triangle"></i>
                        </div>
                        <div className="stat-details">
                          <h3>{stats.itemsToReorder}</h3>
                          <p>Items to Reorder</p>
                        </div>
                      </div>
                    </>
                  ) : null}
=======
                    <div className="stat-details">
                      <h3>{stats.totalProducts.toLocaleString()}</h3>
                      <p>Total Products</p>
                    </div>
                  </div>
                  <div className="stat-item">
                    <div className="stat-icon bg-success">
                      <i className="fas fa-truck-loading"></i>
                    </div>
                    <div className="stat-details">
                      <h3>{stats.pendingDeliveries}</h3>
                      <p>Pending Deliveries</p>
                    </div>
                  </div>
                  <div className="stat-item">
                    <div className="stat-icon bg-info">
                      <i className="fas fa-exchange-alt"></i>
                    </div>
                    <div className="stat-details">
                      <h3>{stats.transfersInProgress}</h3>
                      <p>Transfers in Progress</p>
                    </div>
                  </div>
                  <div className="stat-item">
                    <div className="stat-icon bg-warning">
                      <i className="fas fa-exclamation-triangle"></i>
                    </div>
                    <div className="stat-details">
                      <h3>{stats.itemsToReorder}</h3>
                      <p>Items to Reorder</p>
                    </div>
                  </div>
>>>>>>> feature/salesRep_dashboard
                </div>
              </div>
            </Col>
          </Row>
        </Container>
      </div>
    </div>
  );
};

export default ManagerDashboard; 