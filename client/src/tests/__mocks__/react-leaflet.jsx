import React from 'react';

// Mock components for react-leaflet
export const MapContainer = ({ children, ...props }) => (
  <div data-testid="mock-map-container" className="mock-map-container">{children}</div>
);

export const TileLayer = props => <div data-testid="mock-tile-layer" />;

export const Marker = ({ children, ...props }) => (
  <div data-testid="mock-marker">{children}</div>
);

export const Popup = ({ children }) => (
  <div data-testid="mock-popup">{children}</div>
);

export const Polyline = props => <div data-testid="mock-polyline" />; 