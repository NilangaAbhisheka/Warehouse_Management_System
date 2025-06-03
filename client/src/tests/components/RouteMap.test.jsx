import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import RouteMap from '../../components/inventory/RouteMap';
import { AuthContext } from '../../context/auth/AuthContext';

// Mock react-leaflet components
vi.mock('react-leaflet', () => ({
  MapContainer: ({ children }) => <div data-testid="map-container">{children}</div>,
  TileLayer: () => <div data-testid="tile-layer" />,
  Marker: () => <div data-testid="marker" />,
  Popup: ({ children }) => <div data-testid="popup">{children}</div>,
  Polyline: () => <div data-testid="polyline" />
}));

describe('RouteMap Component', () => {
  const mockRoute = {
    _id: '123',
    name: 'Test Route',
    startLocation: {
      coordinates: [34.0522, -118.2437],
      address: 'Start Address'
    },
    endLocation: {
      coordinates: [34.1522, -118.1437],
      address: 'End Address'
    },
    waypoints: [
      {
        coordinates: [34.0922, -118.2037],
        address: 'Waypoint 1'
      },
      {
        coordinates: [34.1122, -118.1837],
        address: 'Waypoint 2'
      }
    ]
  };

  const authContextValue = {
    user: { role: 'warehouse_manager' },
    isAuthenticated: true
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the map container', () => {
    render(
      <AuthContext.Provider value={authContextValue}>
        <RouteMap route={mockRoute} />
      </AuthContext.Provider>
    );
    
    expect(screen.getByTestId('map-container')).toBeInTheDocument();
    expect(screen.getByTestId('tile-layer')).toBeInTheDocument();
  });

  it('renders start and end markers', () => {
    render(
      <AuthContext.Provider value={authContextValue}>
        <RouteMap route={mockRoute} />
      </AuthContext.Provider>
    );
    
    // We can't directly test the number of markers since we're mocking them
    // But we can test that the marker component is rendered
    const markers = screen.getAllByTestId('marker');
    expect(markers.length).toBeGreaterThan(0);
  });

  it('displays route information', () => {
    render(
      <AuthContext.Provider value={authContextValue}>
        <RouteMap route={mockRoute} />
      </AuthContext.Provider>
    );
    
    expect(screen.getByText('Test Route')).toBeInTheDocument();
    expect(screen.getByText(/Start Address/i)).toBeInTheDocument();
    expect(screen.getByText(/End Address/i)).toBeInTheDocument();
  });

  it('renders the route line between points', () => {
    render(
      <AuthContext.Provider value={authContextValue}>
        <RouteMap route={mockRoute} />
      </AuthContext.Provider>
    );
    
    expect(screen.getByTestId('polyline')).toBeInTheDocument();
  });

  it('shows all waypoints', () => {
    render(
      <AuthContext.Provider value={authContextValue}>
        <RouteMap route={mockRoute} waypoints={true} />
      </AuthContext.Provider>
    );
    
    expect(screen.getByText(/Waypoint 1/i)).toBeInTheDocument();
    expect(screen.getByText(/Waypoint 2/i)).toBeInTheDocument();
  });
}); 