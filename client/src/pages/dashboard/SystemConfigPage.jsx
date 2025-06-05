import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Table, Badge } from 'react-bootstrap';
import { FaCogs, FaBell, FaGlobe, FaHistory } from 'react-icons/fa';
import axios from 'axios';
import { format } from 'date-fns';

const SystemConfigPage = () => {
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [history, setHistory] = useState([]);
  const [activeTab, setActiveTab] = useState('feature-flags');

  // Fetch initial configuration
  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('/api/system/config', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        setConfig(res.data);
        
        // Fetch config history
        const historyRes = await axios.get('/api/system/config/history', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        setHistory(historyRes.data);
        setError(null);
      } catch (err) {
        console.error('Error fetching system config:', err);
        setError(err.response?.data?.msg || 'Failed to load system configuration');
      } finally {
        setLoading(false);
      }
    };

    fetchConfig();
  }, []);

  // Handle feature flag updates
  const handleFeatureFlagChange = async (feature, enabled) => {
    try {
      const token = localStorage.getItem('token');
      const updatedFlags = {};
      
      // Convert existing Map to object and update the changed flag
      if (config.featureFlags instanceof Map) {
        config.featureFlags.forEach((value, key) => {
          updatedFlags[key] = key === feature ? enabled : value;
        });
      } else {
        // Handle case where featureFlags might be a plain object
        Object.entries(config.featureFlags).forEach(([key, value]) => {
          updatedFlags[key] = key === feature ? enabled : value;
        });
      }

      const res = await axios.put(
        '/api/system/config/feature-flags',
        { featureFlags: updatedFlags },
        { headers: { 'Authorization': `Bearer ${token}` }}
      );

      setConfig(res.data);
      setSuccess('Feature flags updated successfully');
      setError(null);
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      console.error('Error updating feature flags:', err);
      setError(err.response?.data?.msg || 'Failed to update feature flags');
      setSuccess(null);
    }
  };

  // Handle notification preference updates
  const handleNotificationChange = async (type, channel, value) => {
    try {
      const token = localStorage.getItem('token');
      const updatedPreferences = {
        ...config.notificationPreferences,
        [channel]: {
          ...config.notificationPreferences[channel],
          types: {
            ...config.notificationPreferences[channel].types,
            [type]: value
          }
        }
      };

      const res = await axios.put(
        '/api/system/config/notifications',
        { notificationPreferences: updatedPreferences },
        { headers: { 'Authorization': `Bearer ${token}` }}
      );

      setConfig(res.data);
      setSuccess('Notification preferences updated successfully');
      setError(null);
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      console.error('Error updating notification preferences:', err);
      setError(err.response?.data?.msg || 'Failed to update notification preferences');
      setSuccess(null);
    }
  };

  // Handle system settings updates
  const handleSettingChange = async (setting, value) => {
    try {
      const token = localStorage.getItem('token');
      const updatedSettings = {
        ...config.systemSettings,
        [setting]: value
      };

      const res = await axios.put(
        '/api/system/config/settings',
        { systemSettings: updatedSettings },
        { headers: { 'Authorization': `Bearer ${token}` }}
      );

      setConfig(res.data);
      setSuccess('System settings updated successfully');
      setError(null);
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      console.error('Error updating system settings:', err);
      setError(err.response?.data?.msg || 'Failed to update system settings');
      setSuccess(null);
    }
  };

  if (loading) {
    return (
      <Container>
        <div className="text-center mt-5">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </Container>
    );
  }

  // Helper function to convert Map to array for rendering
  const getFeatureFlags = () => {
    if (!config || !config.featureFlags) return [];
    
    if (config.featureFlags instanceof Map) {
      return Array.from(config.featureFlags.entries());
    }
    
    // Handle case where featureFlags might be a plain object
    return Object.entries(config.featureFlags);
  };

  return (
    <Container>
      <Row className="mb-4">
        <Col>
          <h1><FaCogs className="me-2" /> System Configuration</h1>
          <p className="lead">Manage system settings and preferences</p>
        </Col>
      </Row>

      {error && (
        <Alert variant="danger" onClose={() => setError(null)} dismissible>
          {error}
        </Alert>
      )}

      {success && (
        <Alert variant="success" onClose={() => setSuccess(null)} dismissible>
          {success}
        </Alert>
      )}

      <Row>
        <Col md={3}>
          <div className="list-group">
            <button
              className={`list-group-item list-group-item-action ${activeTab === 'feature-flags' ? 'active' : ''}`}
              onClick={() => setActiveTab('feature-flags')}
            >
              <FaCogs className="me-2" /> Feature Flags
            </button>
            <button
              className={`list-group-item list-group-item-action ${activeTab === 'notifications' ? 'active' : ''}`}
              onClick={() => setActiveTab('notifications')}
            >
              <FaBell className="me-2" /> Notifications
            </button>
            <button
              className={`list-group-item list-group-item-action ${activeTab === 'settings' ? 'active' : ''}`}
              onClick={() => setActiveTab('settings')}
            >
              <FaGlobe className="me-2" /> System Settings
            </button>
            <button
              className={`list-group-item list-group-item-action ${activeTab === 'history' ? 'active' : ''}`}
              onClick={() => setActiveTab('history')}
            >
              <FaHistory className="me-2" /> Change History
            </button>
          </div>
        </Col>

        <Col md={9}>
          <Card>
            <Card.Body>
              {activeTab === 'feature-flags' && (
                <>
                  <h4>Feature Flags</h4>
                  <p>Enable or disable system modules</p>
                  <Form>
                    {getFeatureFlags().map(([feature, enabled]) => (
                      <Form.Check
                        key={feature}
                        type="switch"
                        id={`feature-${feature}`}
                        label={feature.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        checked={enabled}
                        onChange={(e) => handleFeatureFlagChange(feature, e.target.checked)}
                        className="mb-3"
                      />
                    ))}
                  </Form>
                </>
              )}

              {activeTab === 'notifications' && (
                <>
                  <h4>Notification Preferences</h4>
                  <p>Configure email and SMS notifications</p>
                  
                  <h5 className="mt-4">Email Notifications</h5>
                  <Form>
                    {config?.notificationPreferences?.email?.types && 
                      Object.entries(config.notificationPreferences.email.types).map(([type, enabled]) => (
                        <Form.Check
                          key={type}
                          type="switch"
                          id={`email-${type}`}
                          label={type.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                          checked={enabled}
                          onChange={(e) => handleNotificationChange(type, 'email', e.target.checked)}
                          className="mb-3"
                        />
                      ))
                    }
                  </Form>

                  <h5 className="mt-4">SMS Notifications</h5>
                  <Form>
                    {config?.notificationPreferences?.sms?.types &&
                      Object.entries(config.notificationPreferences.sms.types).map(([type, enabled]) => (
                        <Form.Check
                          key={type}
                          type="switch"
                          id={`sms-${type}`}
                          label={type.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                          checked={enabled}
                          onChange={(e) => handleNotificationChange(type, 'sms', e.target.checked)}
                          className="mb-3"
                        />
                      ))
                    }
                  </Form>
                </>
              )}

              {activeTab === 'settings' && (
                <>
                  <h4>System Settings</h4>
                  <p>Configure system-wide preferences</p>
                  <Form>
                    <Form.Group className="mb-3">
                      <Form.Label>Timezone</Form.Label>
                      <Form.Select
                        value={config?.systemSettings?.timezone || 'UTC'}
                        onChange={(e) => handleSettingChange('timezone', e.target.value)}
                      >
                        <option value="UTC">UTC</option>
                        <option value="America/New_York">Eastern Time</option>
                        <option value="America/Chicago">Central Time</option>
                        <option value="America/Denver">Mountain Time</option>
                        <option value="America/Los_Angeles">Pacific Time</option>
                      </Form.Select>
                    </Form.Group>

                    <Form.Group className="mb-3">
                      <Form.Label>Currency</Form.Label>
                      <Form.Select
                        value={config?.systemSettings?.currency || 'USD'}
                        onChange={(e) => handleSettingChange('currency', e.target.value)}
                      >
                        <option value="USD">US Dollar (USD)</option>
                        <option value="EUR">Euro (EUR)</option>
                        <option value="GBP">British Pound (GBP)</option>
                        <option value="JPY">Japanese Yen (JPY)</option>
                        <option value="CAD">Canadian Dollar (CAD)</option>
                      </Form.Select>
                    </Form.Group>

                    <Form.Group className="mb-3">
                      <Form.Label>Language</Form.Label>
                      <Form.Select
                        value={config?.systemSettings?.language || 'en'}
                        onChange={(e) => handleSettingChange('language', e.target.value)}
                      >
                        <option value="en">English</option>
                        <option value="es">Spanish</option>
                        <option value="fr">French</option>
                        <option value="de">German</option>
                        <option value="it">Italian</option>
                      </Form.Select>
                    </Form.Group>

                    <Form.Group className="mb-3">
                      <Form.Label>Time Format</Form.Label>
                      <Form.Select
                        value={config?.systemSettings?.timeFormat || '24h'}
                        onChange={(e) => handleSettingChange('timeFormat', e.target.value)}
                      >
                        <option value="12h">12-hour</option>
                        <option value="24h">24-hour</option>
                      </Form.Select>
                    </Form.Group>
                  </Form>
                </>
              )}

              {activeTab === 'history' && (
                <>
                  <h4>Configuration Change History</h4>
                  <p>Track all changes made to system configuration</p>
                  <Table responsive>
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Modified By</th>
                        <th>Changes</th>
                      </tr>
                    </thead>
                    <tbody>
                      {history.map((entry, index) => (
                        <tr key={index}>
                          <td>{format(new Date(entry.modifiedAt), 'MMM dd, yyyy HH:mm:ss')}</td>
                          <td>{entry.modifiedBy?.name || 'System'}</td>
                          <td>
                            {entry.changes instanceof Map ? 
                              Array.from(entry.changes.entries()).map(([key, value]) => (
                                <div key={key}>
                                  <Badge bg="info" className="me-2">{key}</Badge>
                                  {typeof value === 'object' ? JSON.stringify(value) : value.toString()}
                                </div>
                              ))
                              :
                              Object.entries(entry.changes || {}).map(([key, value]) => (
                                <div key={key}>
                                  <Badge bg="info" className="me-2">{key}</Badge>
                                  {typeof value === 'object' ? JSON.stringify(value) : value.toString()}
                                </div>
                              ))
                            }
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default SystemConfigPage; 