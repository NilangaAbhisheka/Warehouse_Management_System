import React, { useContext } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import { AuthContext } from '../../context/auth/AuthContext';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons in Leaflet with React
import L from 'leaflet';
import iconUrl from 'leaflet/dist/images/marker-icon.png';
import iconShadowUrl from 'leaflet/dist/images/marker-shadow.png';

// Create a default icon, but with a try/catch to handle test environment
let defaultIcon;
try {
  defaultIcon = L.icon({
    iconUrl,
    shadowUrl: iconShadowUrl,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
  });

  // Set default marker icon
  L.Marker.prototype.options.icon = defaultIcon;
} catch (error) {
  console.warn('Leaflet icon initialization error (likely in test environment):', error);
}

const RouteMap = ({ route, waypoints = false }) => {
  const { user } = useContext(AuthContext);
  
  if (!route || !route.startLocation || !route.endLocation) {
    return <div className="no-route-data">No route data available</div>;
  }

  // Calculate center position for the map
  const startPosition = route.startLocation.coordinates.slice().reverse();
  const endPosition = route.endLocation.coordinates.slice().reverse();
  
  const allPositions = [
    startPosition,
    ...route.waypoints.map(wp => wp.coordinates.slice().reverse()),
    endPosition
  ];
  
  // Create path for polyline
  const routePath = [
    startPosition,
    ...route.waypoints.map(wp => wp.coordinates.slice().reverse()),
    endPosition
  ];

  return (
    <div className="route-map-container">
      <h3>{route.name}</h3>
      <MapContainer 
        center={startPosition} 
        zoom={12} 
        style={{ height: '400px', width: '100%' }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        
        {/* Start Marker */}
        <Marker position={startPosition}>
          <Popup>
            <div>
              <strong>Start:</strong> {route.startLocation.address}
            </div>
          </Popup>
        </Marker>
        
        {/* End Marker */}
        <Marker position={endPosition}>
          <Popup>
            <div>
              <strong>End:</strong> {route.endLocation.address}
            </div>
          </Popup>
        </Marker>
        
        {/* Waypoint Markers */}
        {waypoints && route.waypoints.map((waypoint, index) => (
          <Marker 
            key={index} 
            position={waypoint.coordinates.slice().reverse()}
          >
            <Popup>
              <div>
                <strong>Waypoint {index + 1}:</strong> {waypoint.address}
              </div>
            </Popup>
          </Marker>
        ))}
        
        {/* Route line */}
        <Polyline 
          positions={routePath}
          color="#3388ff"
          weight={4}
          opacity={0.7}
        />
      </MapContainer>
      
      <div className="route-details">
        <div className="route-location">
          <div><strong>Start:</strong> {route.startLocation.address}</div>
          <div><strong>End:</strong> {route.endLocation.address}</div>
        </div>
        
        {waypoints && route.waypoints.length > 0 && (
          <div className="route-waypoints">
            <strong>Waypoints:</strong>
            <ul>
              {route.waypoints.map((waypoint, index) => (
                <li key={index}>{waypoint.address}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default RouteMap; 