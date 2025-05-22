import React, { useState, useEffect, useCallback } from 'react';
import { Container, Row, Col, Card, Button, Table, Badge, Spinner, Alert, Form, ProgressBar } from 'react-bootstrap';
import { FaServer, FaDatabase, FaDownload, FaSync, FaChartLine } from 'react-icons/fa';
import axios from 'axios';
import { format } from 'date-fns';

const SystemManagementPage = () => {
  const [backups, setBackups] = useState([]);
  const [systemStatus, setSystemStatus] = useState(null);
  const [loading, setLoading] = useState({
    backups: true,
    status: true,
    backupProcess: false
  });
  const [error, setError] = useState({
    backups: null,
    status: null,
    backup: null
  });
  const [refreshInterval, setRefreshInterval] = useState(30); // seconds
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [lastRefresh, setLastRefresh] = useState(new Date());

  // Function to fetch backups
  const fetchBackups = useCallback(async () => {
    setLoading(prev => ({ ...prev, backups: true }));
    setError(prev => ({ ...prev, backups: null }));
    
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('/api/system/backups', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      setBackups(res.data.backups || []);
    } catch (err) {
      console.error('Error fetching backups:', err);
      setError(prev => ({ 
        ...prev, 
        backups: 'Failed to load backups. Please try again.' 
      }));
    } finally {
      setLoading(prev => ({ ...prev, backups: false }));
    }
  }, []);
  
  // Function to fetch system status
  const fetchSystemStatus = useCallback(async () => {
    setLoading(prev => ({ ...prev, status: true }));
    setError(prev => ({ ...prev, status: null }));
    
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('/api/system/status', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      setSystemStatus(res.data);
      setLastRefresh(new Date());
    } catch (err) {
      console.error('Error fetching system status:', err);
      setError(prev => ({ 
        ...prev, 
        status: 'Failed to load system status. Please try again.' 
      }));
    } finally {
      setLoading(prev => ({ ...prev, status: false }));
    }
  }, []);
  
  // Function to trigger backup
  const triggerBackup = async () => {
    setLoading(prev => ({ ...prev, backupProcess: true }));
    setError(prev => ({ ...prev, backup: null }));
    
    try {
      const token = localStorage.getItem('token');
      await axios.post('/api/system/backup', {}, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      // Refresh backups list
      await fetchBackups();
    } catch (err) {
      console.error('Error triggering backup:', err);
      setError(prev => ({ 
        ...prev, 
        backup: 'Failed to create backup. Please try again.' 
      }));
    } finally {
      setLoading(prev => ({ ...prev, backupProcess: false }));
    }
  };
  
  // Function to download backup
  const downloadBackup = (fileName) => {
    const token = localStorage.getItem('token');
    const baseUrl = process.env.REACT_APP_API_URL || '';
    window.open(`${baseUrl}/api/system/backups/${fileName}?token=${token}`);
  };

  // Format dates
  const formatDate = (dateString) => {
    return format(new Date(dateString), 'MMM dd, yyyy HH:mm:ss');
  };
  
  // Format file size
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };
  
  // Handle auto-refresh changes
  const handleAutoRefreshChange = (e) => {
    setAutoRefresh(e.target.checked);
  };
  
  const handleIntervalChange = (e) => {
    setRefreshInterval(parseInt(e.target.value));
  };
  
  // Load data on component mount
  useEffect(() => {
    fetchBackups();
    fetchSystemStatus();
  }, [fetchBackups, fetchSystemStatus]);
  
  // Setup auto-refresh interval
  useEffect(() => {
    let timer;
    
    if (autoRefresh && refreshInterval > 0) {
      timer = setInterval(() => {
        fetchSystemStatus();
      }, refreshInterval * 1000);
    }
    
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [autoRefresh, refreshInterval, fetchSystemStatus]);
  
  return (
    <Container>
      <Row className="mb-4">
        <Col>
          <h1><FaServer className="me-2" /> System Management</h1>
          <p className="lead">Monitor and manage server health and database backups</p>
        </Col>
      </Row>
      
      {/* Auto-refresh controls */}
      <Row className="mb-4">
        <Col md={12}>
          <Card>
            <Card.Body className="d-flex align-items-center">
              <Button 
                variant="outline-primary" 
                onClick={() => { fetchSystemStatus(); fetchBackups(); }}
                className="me-3"
              >
                <FaSync className="me-1" /> Refresh Now
              </Button>
              
              <Form.Check 
                type="switch"
                id="auto-refresh-switch"
                label="Auto-refresh"
                checked={autoRefresh}
                onChange={handleAutoRefreshChange}
                className="me-3"
              />
              
              <Form.Select 
                value={refreshInterval} 
                onChange={handleIntervalChange}
                style={{ width: 'auto' }}
                className="me-3"
                disabled={!autoRefresh}
              >
                <option value="10">Every 10 seconds</option>
                <option value="30">Every 30 seconds</option>
                <option value="60">Every 1 minute</option>
                <option value="300">Every 5 minutes</option>
              </Form.Select>
              
              <small className="text-muted ms-auto">
                Last updated: {formatDate(lastRefresh)}
              </small>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Server Health Monitoring */}
      <Row className="mb-4">
        <Col>
          <h2><FaChartLine className="me-2" /> Environment Monitor</h2>
          
          {error.status && <Alert variant="danger">{error.status}</Alert>}
          
          {loading.status ? (
            <div className="text-center py-5">
              <Spinner animation="border" />
              <p className="mt-2">Loading system status...</p>
            </div>
          ) : !systemStatus ? (
            <Alert variant="info">No system status information available</Alert>
          ) : (
            <>
              {/* Memory Usage */}
              <Card className="mb-3">
                <Card.Header>
                  <h5 className="mb-0">Memory Usage</h5>
                </Card.Header>
                <Card.Body>
                  <Row>
                    <Col md={9}>
                      <ProgressBar 
                        now={parseFloat(systemStatus.memory.usagePercent)} 
                        label={`${systemStatus.memory.usagePercent}%`}
                        variant={
                          parseFloat(systemStatus.memory.usagePercent) > 90 ? 'danger' :
                          parseFloat(systemStatus.memory.usagePercent) > 70 ? 'warning' : 'success'
                        }
                        className="mb-3"
                        style={{ height: '25px' }}
                      />
                    </Col>
                    <Col md={3} className="text-end">
                      <Badge bg="primary" className="p-2">
                        {formatFileSize(systemStatus.memory.used)} / {formatFileSize(systemStatus.memory.total)}
                      </Badge>
                    </Col>
                  </Row>
                  <div className="d-flex justify-content-between small text-muted">
                    <span>Total: {formatFileSize(systemStatus.memory.total)}</span>
                    <span>Free: {formatFileSize(systemStatus.memory.free)}</span>
                    <span>Used: {formatFileSize(systemStatus.memory.used)}</span>
                  </div>
                </Card.Body>
              </Card>

              {/* CPU & Server Info */}
              <Row className="mb-3">
                <Col md={6}>
                  <Card className="h-100">
                    <Card.Header>
                      <h5 className="mb-0">CPU Information</h5>
                    </Card.Header>
                    <Card.Body>
                      <Table className="mb-0">
                        <tbody>
                          <tr>
                            <td>Model</td>
                            <td>{systemStatus.cpu.model}</td>
                          </tr>
                          <tr>
                            <td>Cores</td>
                            <td>{systemStatus.cpu.count}</td>
                          </tr>
                          <tr>
                            <td>Speed</td>
                            <td>{systemStatus.cpu.speed} MHz</td>
                          </tr>
                        </tbody>
                      </Table>
                    </Card.Body>
                  </Card>
                </Col>
                <Col md={6}>
                  <Card className="h-100">
                    <Card.Header>
                      <h5 className="mb-0">Server Information</h5>
                    </Card.Header>
                    <Card.Body>
                      <Table className="mb-0">
                        <tbody>
                          <tr>
                            <td>Hostname</td>
                            <td>{systemStatus.serverInfo.hostname}</td>
                          </tr>
                          <tr>
                            <td>Platform</td>
                            <td>
                              {systemStatus.serverInfo.platform} {systemStatus.serverInfo.release} 
                              ({systemStatus.serverInfo.arch})
                            </td>
                          </tr>
                          <tr>
                            <td>Uptime</td>
                            <td>{systemStatus.uptime.formatted}</td>
                          </tr>
                        </tbody>
                      </Table>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>

              {/* MongoDB & API Performance */}
              <Row>
                <Col md={6}>
                  <Card className="h-100">
                    <Card.Header>
                      <h5 className="mb-0">MongoDB Status</h5>
                    </Card.Header>
                    <Card.Body>
                      <div className="text-center mb-3">
                        <Badge 
                          bg={systemStatus.mongodb.status === 1 ? 'success' : 'danger'} 
                          className="p-2 mb-3"
                          style={{ fontSize: '1rem' }}
                        >
                          {systemStatus.mongodb.statusText}
                        </Badge>
                      </div>
                      <Table className="mb-0">
                        <tbody>
                          <tr>
                            <td>Host</td>
                            <td>{systemStatus.mongodb.host || 'localhost'}</td>
                          </tr>
                          <tr>
                            <td>Database</td>
                            <td>{systemStatus.mongodb.name || 'warehouse-db'}</td>
                          </tr>
                          <tr>
                            <td>Status Code</td>
                            <td>{systemStatus.mongodb.status}</td>
                          </tr>
                        </tbody>
                      </Table>
                    </Card.Body>
                  </Card>
                </Col>
                <Col md={6}>
                  <Card className="h-100">
                    <Card.Header>
                      <h5 className="mb-0">API Performance</h5>
                    </Card.Header>
                    <Card.Body className="d-flex flex-column justify-content-center align-items-center">
                      {systemStatus.apiResponseTimes.count > 0 ? (
                        <>
                          <h2 className="display-4 mb-3">
                            {systemStatus.apiResponseTimes.average.toFixed(2)} ms
                          </h2>
                          <p className="text-muted">
                            Average response time based on {systemStatus.apiResponseTimes.count} requests
                          </p>
                          <Badge 
                            bg={
                              systemStatus.apiResponseTimes.average < 100 ? 'success' :
                              systemStatus.apiResponseTimes.average < 300 ? 'warning' : 'danger'
                            }
                          >
                            {
                              systemStatus.apiResponseTimes.average < 100 ? 'Excellent' :
                              systemStatus.apiResponseTimes.average < 300 ? 'Good' : 'Slow'
                            }
                          </Badge>
                        </>
                      ) : (
                        <Alert variant="info" className="mb-0">
                          No API response data available yet
                        </Alert>
                      )}
                    </Card.Body>
                  </Card>
                </Col>
              </Row>
            </>
          )}
        </Col>
      </Row>

      {/* Database Backup Management */}
      <Row className="mb-4">
        <Col>
          <h2><FaDatabase className="me-2" /> Database Backup</h2>
          
          {error.backup && <Alert variant="danger">{error.backup}</Alert>}
          {error.backups && <Alert variant="danger">{error.backups}</Alert>}

          <Card className="mb-3">
            <Card.Body className="d-flex justify-content-between align-items-center">
              <div>
                <h5 className="mb-1">Manual Backup</h5>
                <p className="text-muted mb-0">
                  Create a backup of the MongoDB database
                </p>
              </div>
              <Button 
                variant="primary" 
                onClick={triggerBackup}
                disabled={loading.backupProcess}
              >
                {loading.backupProcess ? (
                  <>
                    <Spinner animation="border" size="sm" className="me-2" />
                    Backing up...
                  </>
                ) : (
                  <>Trigger Backup</>
                )}
              </Button>
            </Card.Body>
          </Card>
          
          <Card>
            <Card.Header>
              <h5 className="mb-0">Backup History</h5>
            </Card.Header>
            <Card.Body>
              {loading.backups ? (
                <div className="text-center py-4">
                  <Spinner animation="border" />
                  <p className="mt-2">Loading backups...</p>
                </div>
              ) : backups.length === 0 ? (
                <Alert variant="info">
                  No backups found. Use the "Trigger Backup" button to create your first backup.
                </Alert>
              ) : (
                <Table responsive striped hover>
                  <thead>
                    <tr>
                      <th>Filename</th>
                      <th>Created At</th>
                      <th>Size</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {backups.map((backup, index) => (
                      <tr key={index}>
                        <td>{backup.fileName}</td>
                        <td>{formatDate(backup.timestamp)}</td>
                        <td>{formatFileSize(backup.size)}</td>
                        <td>
                          <Button 
                            variant="outline-primary" 
                            size="sm"
                            onClick={() => downloadBackup(backup.fileName)}
                          >
                            <FaDownload className="me-1" /> Download
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default SystemManagementPage; 