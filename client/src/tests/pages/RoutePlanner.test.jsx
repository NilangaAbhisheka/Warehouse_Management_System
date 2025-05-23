import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { AuthContext } from '../../context/auth/AuthContext';
import RoutePlanner from '../../pages/dashboard/RoutePlanner';
import axios from 'axios';
import { act } from 'react-dom/test-utils';

// Mock axios
vi.mock('axios');

// Mock the RouteMap component
vi.mock('../../components/inventory/RouteMap', () => ({
  default: ({ route }) => (
    <div data-testid="mock-route-map">
      <div>Start: {route.startLocation.address}</div>
      <div>End: {route.endLocation.address}</div>
      {route.waypoints.map((wp, index) => (
        <div key={index}>Waypoint: {wp.address}</div>
      ))}
    </div>
  )
}));

describe('RoutePlanner Component', () => {
  const authContextValue = {
    user: { 
      _id: '123', 
      name: 'Test User', 
      role: 'warehouse_manager' 
    },
    isAuthenticated: true
  };

  const mockRoutes = [
    {
      _id: '1',
      name: 'Downtown Route',
      startLocation: { 
        coordinates: [34.0522, -118.2437],
        address: '123 Main St' 
      },
      endLocation: { 
        coordinates: [34.0522, -118.2437],
        address: '456 Elm St' 
      },
      waypoints: [
        { 
          coordinates: [34.0522, -118.2437],
          address: '789 Oak St' 
        }
      ]
    },
    {
      _id: '2',
      name: 'Suburban Route',
      startLocation: { 
        coordinates: [34.0522, -118.2437],
        address: '123 First St' 
      },
      endLocation: { 
        coordinates: [34.0522, -118.2437],
        address: '456 Second St' 
      },
      waypoints: []
    }
  ];

  beforeEach(() => {
    vi.resetAllMocks();
    // Mock the axios.get call for fetching routes
    axios.get.mockResolvedValue({ data: mockRoutes });
  });

  it('renders the route planner page', async () => {
    await act(async () => {
      render(
        <BrowserRouter>
          <AuthContext.Provider value={authContextValue}>
            <RoutePlanner />
          </AuthContext.Provider>
        </BrowserRouter>
      );
    });
    
    // Wait for data to load and component to update
    await waitFor(() => {
      expect(screen.queryByText(/Loading routes/i)).not.toBeInTheDocument();
    });
    
    expect(screen.getByTestId('route-planner')).toBeInTheDocument();
    expect(screen.getByTestId('create-route-button')).toBeInTheDocument();
    
    // Verify API call
    expect(axios.get).toHaveBeenCalledWith('/api/routes');
  });

  it('displays the list of routes', async () => {
    await act(async () => {
      render(
        <BrowserRouter>
          <AuthContext.Provider value={authContextValue}>
            <RoutePlanner />
          </AuthContext.Provider>
        </BrowserRouter>
      );
    });
    
    // Wait for loading to complete
    await waitFor(() => {
      expect(screen.queryByText(/Loading routes/i)).not.toBeInTheDocument();
    });
    
    // Check if routes are displayed
    expect(screen.getByText('Downtown Route')).toBeInTheDocument();
    expect(screen.getByText('Suburban Route')).toBeInTheDocument();
  });

  it('opens the create route form when button is clicked', async () => {
    await act(async () => {
      render(
        <BrowserRouter>
          <AuthContext.Provider value={authContextValue}>
            <RoutePlanner />
          </AuthContext.Provider>
        </BrowserRouter>
      );
    });
    
    // Wait for loading to finish
    await waitFor(() => {
      expect(screen.queryByText(/Loading routes/i)).not.toBeInTheDocument();
    });
    
    // Click the create button
    const createButton = screen.getByTestId('create-route-button');
    await act(async () => {
      fireEvent.click(createButton);
    });
    
    // Check if form is displayed
    expect(screen.getByTestId('route-form')).toBeInTheDocument();
    expect(screen.getByLabelText(/Route Name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Start Address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/End Address/i)).toBeInTheDocument();
  });

  it('validates form inputs', async () => {
    await act(async () => {
      render(
        <BrowserRouter>
          <AuthContext.Provider value={authContextValue}>
            <RoutePlanner />
          </AuthContext.Provider>
        </BrowserRouter>
      );
    });
    
    // Wait for loading to finish
    await waitFor(() => {
      expect(screen.queryByText(/Loading routes/i)).not.toBeInTheDocument();
    });
    
    // Open the form
    const createButton = screen.getByTestId('create-route-button');
    await act(async () => {
      fireEvent.click(createButton);
    });
    
    // Submit form without filling it
    const submitButton = screen.getByTestId('save-route-button');
    await act(async () => {
      fireEvent.click(submitButton);
    });
    
    // Check for validation errors
    expect(screen.getByText(/Route name is required/i)).toBeInTheDocument();
    expect(screen.getByText(/Start address is required/i)).toBeInTheDocument();
    expect(screen.getByText(/End address is required/i)).toBeInTheDocument();
  });

  it('submits a new route successfully', async () => {
    // Mock the axios.post call for creating a route
    axios.post.mockResolvedValue({ 
      data: {
        _id: '3',
        name: 'New Test Route',
        startLocation: { 
          coordinates: [34.0522, -118.2437],
          address: '123 Test St' 
        },
        endLocation: { 
          coordinates: [34.0522, -118.2437],
          address: '456 Test Ave' 
        },
        waypoints: []
      }
    });

    await act(async () => {
      render(
        <BrowserRouter>
          <AuthContext.Provider value={authContextValue}>
            <RoutePlanner />
          </AuthContext.Provider>
        </BrowserRouter>
      );
    });
    
    // Wait for loading to finish
    await waitFor(() => {
      expect(screen.queryByText(/Loading routes/i)).not.toBeInTheDocument();
    });
    
    // Open the form
    const createButton = screen.getByTestId('create-route-button');
    await act(async () => {
      fireEvent.click(createButton);
    });
    
    // Fill out the form
    await act(async () => {
      fireEvent.change(screen.getByLabelText(/Route Name/i), {
        target: { value: 'New Test Route' }
      });
      
      fireEvent.change(screen.getByLabelText(/Start Address/i), {
        target: { value: '123 Test St' }
      });
      
      fireEvent.change(screen.getByLabelText(/End Address/i), {
        target: { value: '456 Test Ave' }
      });
      
      // Submit the form
      fireEvent.click(screen.getByTestId('save-route-button'));
    });
    
    // Verify API call
    await waitFor(() => {
      expect(axios.post).toHaveBeenCalledWith('/api/routes', {
        name: 'New Test Route',
        startAddress: '123 Test St',
        endAddress: '456 Test Ave',
        waypoints: []
      });
    });
    
    // Check for success notification
    await waitFor(() => {
      expect(screen.getByTestId('notification')).toBeInTheDocument();
      expect(screen.getByText(/Route created successfully/i)).toBeInTheDocument();
    });
  });

  it('shows route details when a route is selected', async () => {
    await act(async () => {
      render(
        <BrowserRouter>
          <AuthContext.Provider value={authContextValue}>
            <RoutePlanner />
          </AuthContext.Provider>
        </BrowserRouter>
      );
    });
    
    // Wait for loading to finish and routes to load
    await waitFor(() => {
      expect(screen.queryByText(/Loading routes/i)).not.toBeInTheDocument();
    });
    
    // Find and click the first route
    const routeItem = screen.getByTestId(`route-item-1`);
    await act(async () => {
      fireEvent.click(routeItem);
    });
    
    // Check for route details
    await waitFor(() => {
      expect(screen.getByTestId('route-details')).toBeInTheDocument();
      expect(screen.getByText(/Route Details/i)).toBeInTheDocument();
    });
  });
}); 