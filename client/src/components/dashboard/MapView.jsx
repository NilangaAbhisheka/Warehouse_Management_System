import React, { useEffect, useRef } from 'react';
import { Card, Alert } from 'react-bootstrap';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './MapView.css';

// Fix for marker icons in Leaflet with React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
});

const MapView = ({ routeData, completedRouteData, customers }) => {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);

  useEffect(() => {
    // Initialize map if not already initialized
    if (!mapInstance.current && mapRef.current) {
      mapInstance.current = L.map(mapRef.current).setView([0, 0], 13);
      
      // Add tile layer (OpenStreetMap)
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }).addTo(mapInstance.current);
    }

    // Update map when routeData or customers change
    if (mapInstance.current && (routeData || customers)) {
      updateMap();
    }

    // Cleanup function
    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, [routeData, completedRouteData, customers]);

  const updateMap = () => {
    const map = mapInstance.current;
    
    // Clear existing layers
    map.eachLayer((layer) => {
      if (layer instanceof L.Marker || layer instanceof L.Polyline) {
        map.removeLayer(layer);
      }
    });

    // Add customer markers if customers are provided
    if (customers && Array.isArray(customers)) {
      customers.forEach(customer => {
        if (customer.location && customer.location.coordinates) {
          const [lng, lat] = customer.location.coordinates;
          if (lat && lng) {
            L.marker([lat, lng])
              .addTo(map)
              .bindPopup(`
                <b>${customer.shopName}</b><br/>
                Customer ID: ${customer.customerId}<br/>
                Address: ${customer.address.street}, ${customer.address.city}
              `);
          }
        }
      });
    }

    if (!routeData || !routeData.startLocation || !routeData.endLocation) {
      return;
    }

    // Extract coordinates
    const startCoords = routeData.startLocation.coordinates;
    const endCoords = routeData.endLocation.coordinates;
    
    if (!startCoords || !endCoords || !Array.isArray(startCoords) || !Array.isArray(endCoords)) {
      return;
    }

    // Leaflet uses [lat, lng] but GeoJSON uses [lng, lat]
    const start = [startCoords[1], startCoords[0]];
    const end = [endCoords[1], endCoords[0]];
    
    // Create markers
    const startMarker = L.marker(start)
      .addTo(map)
      .bindPopup(`<b>Start:</b> ${routeData.startLocation.address || 'Start Location'}`);
    
    const endMarker = L.marker(end)
      .addTo(map)
      .bindPopup(`<b>End:</b> ${routeData.endLocation.address || 'End Location'}`);
    
    // Create waypoints if they exist
    const waypoints = [];
    
    if (routeData.waypoints && Array.isArray(routeData.waypoints)) {
      routeData.waypoints.forEach((waypoint, index) => {
        if (waypoint.coordinates && Array.isArray(waypoint.coordinates)) {
          // Leaflet uses [lat, lng] but GeoJSON uses [lng, lat]
          const waypointCoords = [waypoint.coordinates[1], waypoint.coordinates[0]];
          waypoints.push(waypointCoords);
          
          L.marker(waypointCoords)
            .addTo(map)
            .bindPopup(`<b>Waypoint ${index + 1}:</b> ${waypoint.address || 'Waypoint'}`);
        }
      });
    }

    // Create polyline for planned route
    const routePoints = [start, ...waypoints, end];
    const plannedRoute = L.polyline(routePoints, { color: 'blue', weight: 4 })
      .addTo(map)
      .bindPopup('Planned Route');

    // Create polyline for completed route if available
    if (completedRouteData && completedRouteData.actualRoute && 
        completedRouteData.actualRoute.waypoints && 
        Array.isArray(completedRouteData.actualRoute.waypoints)) {
        
      const completedPoints = completedRouteData.actualRoute.waypoints.map(wp => {
        // Leaflet uses [lat, lng] but GeoJSON uses [lng, lat]
        return [wp.coordinates[1], wp.coordinates[0]];
      });
      
      if (completedPoints.length > 1) {
        const completedRoute = L.polyline(completedPoints, { color: 'green', weight: 4, dashArray: '5, 10' })
          .addTo(map)
          .bindPopup('Completed Route');
      }
    }

    // Fit map to bounds
    const bounds = L.latLngBounds([...routePoints]);
    map.fitBounds(bounds, { padding: [50, 50] });
  };

  if (!routeData && (!customers || customers.length === 0)) {
    return (
      <Alert variant="info">
        No data available to display on the map.
      </Alert>
    );
  }

  return (
    <div className="map-view-container">
      <div id="route-map" ref={mapRef} className="route-map"></div>
      <div className="map-legend">
        <div className="legend-item">
          <div className="legend-marker planned"></div>
          <span>Planned Route</span>
        </div>
        <div className="legend-item">
          <div className="legend-marker completed"></div>
          <span>Completed Route</span>
        </div>
        {customers && customers.length > 0 && (
          <div className="legend-item">
            <div className="legend-marker customer"></div>
            <span>Customer Location</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default MapView; 