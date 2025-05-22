import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import axios from 'axios';
import SystemManagementPage from '../SystemManagementPage';

// Mock axios
jest.mock('axios');

// Mock localStorage
const localStorageMock = {
  getItem: jest.fn(() => 'test-token'),
  setItem: jest.fn(),
  clear: jest.fn()
};
Object.defineProperty(window, 'localStorage', { value: localStorageMock });

// Mock window.open
window.open = jest.fn();

describe('SystemManagementPage Component', () => {
  const mockSystemStatus = {
    success: true,
    serverInfo: {
      hostname: 'test-server',
      platform: 'linux',
      release: '5.10.0',
      type: 'Linux',
      arch: 'x64'
    },
    memory: {
      total: 16000000000,
      free: 8000000000,
      used: 8000000000,
      usagePercent: '50.00'
    },
    cpu: {
      model: 'Intel(R) Core(TM) i7 CPU',
      count: 8,
      speed: 2600
    },
    uptime: {
      total: 86400,
      formatted: '24h 0m 0s'
    },
    mongodb: {
      status: 1,
      statusText: 'Connected',
      host: 'localhost',
      name: 'warehouse-db'
    },
    apiResponseTimes: {
      average: 120,
      count: 150
    }
  };
  
  const mockBackups = {
    success: true,
    backups: [
      {
        fileName: 'warehouse-db-2023-05-20T12-00-00Z.gz',
        timestamp: '2023-05-20T12:00:00Z',
        size: 1024000
      },
      {
        fileName: 'warehouse-db-2023-05-19T12-00-00Z.gz',
        timestamp: '2023-05-19T12:00:00Z',
        size: 1024000
      }
    ]
  };
  
  beforeEach(() => {
    // Reset mocks
    axios.get.mockReset();
    axios.post.mockReset();
    
    // Mock successful responses
    axios.get.mockImplementation((url) => {
      if (url === '/api/system/status') {
        return Promise.resolve({ data: mockSystemStatus });
      } else if (url === '/api/system/backups') {
        return Promise.resolve({ data: mockBackups });
      }
      return Promise.reject(new Error('Not found'));
    });
    
    axios.post.mockImplementation((url) => {
      if (url === '/api/system/backup') {
        return Promise.resolve({ 
          data: { 
            success: true, 
            msg: 'Backup completed successfully',
            backup: {
              fileName: 'new-backup.gz',
              timestamp: new Date().toISOString(),
              size: 1024000
            }
          } 
        });
      }
      return Promise.reject(new Error('Not found'));
    });
  });
  
  it('renders loading spinners initially', async () => {
    render(<SystemManagementPage />);
    
    expect(screen.getByText('Loading system status...')).toBeInTheDocument();
    expect(screen.getByText('Loading backups...')).toBeInTheDocument();
  });
  
  it('displays system status after loading', async () => {
    render(<SystemManagementPage />);
    
    // Wait for data to load
    await waitFor(() => {
      expect(screen.queryByText('Loading system status...')).not.toBeInTheDocument();
    });
    
    // Check memory usage info is displayed
    expect(screen.getByText('Memory Usage')).toBeInTheDocument();
    expect(screen.getByText('50.00%')).toBeInTheDocument();
    
    // Check CPU info is displayed
    expect(screen.getByText('CPU Information')).toBeInTheDocument();
    expect(screen.getByText('Intel(R) Core(TM) i7 CPU')).toBeInTheDocument();
    
    // Check MongoDB status is displayed
    expect(screen.getByText('MongoDB Status')).toBeInTheDocument();
    expect(screen.getByText('Connected')).toBeInTheDocument();
    
    // Check API performance is displayed
    expect(screen.getByText('API Performance')).toBeInTheDocument();
    expect(screen.getByText('120.00 ms')).toBeInTheDocument();
  });
  
  it('displays backup list after loading', async () => {
    render(<SystemManagementPage />);
    
    // Wait for data to load
    await waitFor(() => {
      expect(screen.queryByText('Loading backups...')).not.toBeInTheDocument();
    });
    
    // Check backup history is displayed
    expect(screen.getByText('Backup History')).toBeInTheDocument();
    expect(screen.getByText('warehouse-db-2023-05-20T12-00-00Z.gz')).toBeInTheDocument();
    expect(screen.getByText('warehouse-db-2023-05-19T12-00-00Z.gz')).toBeInTheDocument();
  });
  
  it('triggers backup when button is clicked', async () => {
    render(<SystemManagementPage />);
    
    // Wait for data to load
    await waitFor(() => {
      expect(screen.queryByText('Loading backups...')).not.toBeInTheDocument();
    });
    
    // Find and click the backup button
    const backupButton = screen.getByText('Trigger Backup');
    fireEvent.click(backupButton);
    
    // Verify that backup API was called
    expect(axios.post).toHaveBeenCalledWith(
      '/api/system/backup',
      {},
      { headers: { 'Authorization': 'Bearer test-token' } }
    );
    
    // Should show loading state
    expect(screen.getByText('Backing up...')).toBeInTheDocument();
    
    // Wait for backup to complete
    await waitFor(() => {
      expect(screen.queryByText('Backing up...')).not.toBeInTheDocument();
      expect(screen.getByText('Trigger Backup')).toBeInTheDocument();
    });
  });
  
  it('refreshes data when refresh button is clicked', async () => {
    render(<SystemManagementPage />);
    
    // Wait for initial data to load
    await waitFor(() => {
      expect(screen.queryByText('Loading system status...')).not.toBeInTheDocument();
    });
    
    // Reset mocks to track new calls
    axios.get.mockClear();
    
    // Find and click the refresh button
    const refreshButton = screen.getByText('Refresh Now');
    fireEvent.click(refreshButton);
    
    // Verify that APIs were called again
    expect(axios.get).toHaveBeenCalledWith(
      '/api/system/status',
      { headers: { 'Authorization': 'Bearer test-token' } }
    );
    
    expect(axios.get).toHaveBeenCalledWith(
      '/api/system/backups',
      { headers: { 'Authorization': 'Bearer test-token' } }
    );
  });
  
  it('handles download backup action', async () => {
    render(<SystemManagementPage />);
    
    // Wait for data to load
    await waitFor(() => {
      expect(screen.queryByText('Loading backups...')).not.toBeInTheDocument();
    });
    
    // Find and click a download button
    const downloadButtons = screen.getAllByText('Download');
    fireEvent.click(downloadButtons[0]); // Click the first download button
    
    // Verify window.open was called with the correct URL
    expect(window.open).toHaveBeenCalledWith(
      '/api/system/backups/warehouse-db-2023-05-20T12-00-00Z.gz?token=test-token'
    );
  });
  
  it('enables auto-refresh when switch is toggled', async () => {
    jest.useFakeTimers();
    
    render(<SystemManagementPage />);
    
    // Wait for data to load
    await waitFor(() => {
      expect(screen.queryByText('Loading system status...')).not.toBeInTheDocument();
    });
    
    // Find and toggle the auto-refresh switch
    const autoRefreshSwitch = screen.getByLabelText('Auto-refresh');
    fireEvent.click(autoRefreshSwitch);
    
    // Reset API call counters
    axios.get.mockClear();
    
    // Advance timers to trigger auto-refresh (default 30 seconds)
    jest.advanceTimersByTime(30000);
    
    // Verify system status API was called again
    expect(axios.get).toHaveBeenCalledWith(
      '/api/system/status',
      { headers: { 'Authorization': 'Bearer test-token' } }
    );
    
    jest.useRealTimers();
  });
}); 