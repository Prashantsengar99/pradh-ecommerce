// ============================================================
// 🗺️ TRACKING MAP COMPONENT — PRADH DESI FUEL (v2 — SMART)
// Status-based dynamic current location:
//   • pending/paid/processing/packed/shipped → 🏭 Noida (warehouse)
//   • out_for_delivery                       → 🛵 near destination
//   • delivered                              → ✅ at destination
//
// 3 pins hamesha dikhata hai:
//   🏭 Warehouse (Noida)  →  📦/✅ Current  →  📍/🏠 Destination
// Plus gold dashed route line inka beech mein.
//
// Agar admin ne explicitly `currentLocation` set kiya (via status update),
// to woh priority le lega — status-based fallback nahi use hoga.
//
// PROPS:
//   currentCity       — admin se aaya city (empty ho sakta hai)
//   destinationCity   — customer ka city
//   status            — order status
// ============================================================

import { useEffect, useRef, useState } from 'react';
import { WAREHOUSE, getCityCoordinates } from '../utils/hubCoordinates';
import '../styles/trackingMap.css';

// 🧠 Status → current location logic
// Returns: { city, atWarehouse, atDestination, source }
function deriveCurrentLocation(status, explicitCity, destCity) {
  // 1️⃣ Agar admin ne explicitly city bheji → wahi use karo
  if (explicitCity && explicitCity.trim()) {
    return { city: explicitCity.trim(), atWarehouse: false, atDestination: false, source: 'admin' };
  }

  // 2️⃣ Status-based smart fallback
  const warehouseStatuses = ['pending', 'paid', 'confirmed', 'processing', 'packed', 'shipped'];
  const destinationStatuses = ['out_for_delivery', 'delivered'];

  if (warehouseStatuses.includes(status)) {
    return { city: WAREHOUSE.city, atWarehouse: true, atDestination: false, source: 'status' };
  }
  if (destinationStatuses.includes(status)) {
    return { city: destCity || WAREHOUSE.city, atWarehouse: false, atDestination: true, source: 'status' };
  }

  // 3️⃣ Unknown status → default warehouse
  return { city: WAREHOUSE.city, atWarehouse: true, atDestination: false, source: 'default' };
}

const TrackingMap = ({ currentCity, destinationCity, status }) => {
  const mapRef = useRef(null);
  const containerRef = useRef(null);
  const layersRef = useRef([]);
  const [statusLabel, setStatusLabel] = useState('');

  useEffect(() => {
    let cancelled = false;

    const buildMap = async () => {
      if (!containerRef.current) return;

      // 🛡️ Purana map destroy karke fresh banao
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        layersRef.current = [];
      }

      if (typeof window.L === 'undefined') {
        console.warn('Leaflet (window.L) not loaded — index.html mein Leaflet script add karo.');
        return;
      }

      // 🧠 Smart current location derive karo
      const derived = deriveCurrentLocation(status, currentCity, destinationCity);
      setStatusLabel(
        derived.source === 'admin'
          ? `Admin update: ${derived.city}`
          : derived.atWarehouse
            ? `At Warehouse (${WAREHOUSE.city})`
            : derived.atDestination
              ? `At Destination (${derived.city})`
              : derived.city
      );

      // 📍 Sab coordinates lo (async — Nominatim fallback ho sakta hai)
      const [src, curr, dest] = await Promise.all([
        Promise.resolve({ lat: WAREHOUSE.lat, lng: WAREHOUSE.lng, city: WAREHOUSE.city }),
        getCityCoordinates(derived.city),
        destinationCity ? getCityCoordinates(destinationCity) : Promise.resolve(null),
      ]);

      if (cancelled) return;

      // Valid points
      const points = [];
      if (src) points.push({ ...src, type: 'source' });
      if (curr) points.push({ ...curr, type: 'current' });
      if (dest) points.push({ ...dest, type: 'destination' });

      if (points.length === 0) return;

      // 🗺️ Map init
      const map = window.L.map(containerRef.current, {
        center: [points[0].lat, points[0].lng],
        zoom: 5,
        scrollWheelZoom: false,
        attributionControl: true,
      });
      mapRef.current = map;

      // 🎨 OpenStreetMap tiles (free)
      window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 18,
      }).addTo(map);

      const isDelivered = status === 'delivered';
      const isOutForDelivery = status === 'out_for_delivery';

      // 🏭 SOURCE PIN — warehouse (gold) — hamesha
      if (src) {
        const marker = window.L.marker([src.lat, src.lng], {
          icon: makeIcon('🏭', '#A67C2E'),
          zIndexOffset: 500,
        }).addTo(map);
        marker.bindPopup(`<strong>🏭 Warehouse</strong><br>${src.city}, UP<br><em>Source</em>`);
        layersRef.current.push(marker);
      }

      // 📦/✅ CURRENT PIN — status ke hisaab se
      if (curr) {
        let emoji = '📦';
        let color = '#3b82f6'; // blue — in transit
        let label = 'Currently Here';

        if (isDelivered) {
          emoji = '✅';
          color = '#22c55e'; // green
          label = 'Delivered';
        } else if (isOutForDelivery) {
          emoji = '🛵';
          color = '#f59e0b'; // amber — out for delivery
          label = 'Out for Delivery';
        } else if (derived.atWarehouse) {
          emoji = '🏭';
          color = '#A67C2E'; // gold — still at warehouse
          label = 'At Warehouse';
        }

        const marker = window.L.marker([curr.lat, curr.lng], {
          icon: makeIcon(emoji, color),
          zIndexOffset: 1000,
        }).addTo(map);
        marker.bindPopup(
          `<strong>${emoji} ${label}</strong><br>${curr.city}` +
          (derived.source === 'admin' ? '<br><em>(admin update)</em>' : '')
        );
        layersRef.current.push(marker);
      }

      // 📍/🏠 DESTINATION PIN — customer city
      if (dest) {
        const emoji = isDelivered ? '🏠' : '📍';
        const color = isDelivered ? '#22c55e' : '#dc2626';
        const marker = window.L.marker([dest.lat, dest.lng], {
          icon: makeIcon(emoji, color),
          zIndexOffset: 700,
        }).addTo(map);
        marker.bindPopup(
          `<strong>${isDelivered ? '🏠 Delivered Here' : '📍 Destination'}</strong><br>${dest.city}<br><em>Customer address</em>`
        );
        layersRef.current.push(marker);
      }

      // 🛣️ ROUTE LINE — source → current → destination (gold dashed)
      const routePoints = [];
      if (src) routePoints.push([src.lat, src.lng]);
      if (curr) routePoints.push([curr.lat, curr.lng]);
      if (dest) routePoints.push([dest.lat, dest.lng]);

      if (routePoints.length >= 2) {
        const polyline = window.L.polyline(routePoints, {
          color: '#A67C2E',
          weight: 3,
          opacity: 0.85,
          dashArray: '8, 10',
        }).addTo(map);
        layersRef.current.push(polyline);
      }

      // 🎯 Auto-fit bounds
      if (routePoints.length >= 2) {
        map.fitBounds(window.L.latLngBounds(routePoints), { padding: [50, 50], maxZoom: 8 });
      } else if (points.length === 1) {
        map.setView([points[0].lat, points[0].lng], 6);
      }

      // Fix: modal ke andar partial render issue
      setTimeout(() => {
        if (mapRef.current && !cancelled) {
          mapRef.current.invalidateSize();
        }
      }, 200);
    };

    buildMap();

    // 🧹 Cleanup
    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        layersRef.current = [];
      }
    };
  }, [currentCity, destinationCity, status]);

  // 🎨 Custom marker icon
  const makeIcon = (emoji, color) => {
    return window.L.divIcon({
      className: 'pradh-tracking-marker',
      html: `<div style="
        background: ${color};
        width: 38px; height: 38px;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        display: flex; align-items: center; justify-content: center;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        border: 3px solid #fff;
      "><span style="transform: rotate(45deg); font-size: 18px;">${emoji}</span></div>`,
      iconSize: [38, 38],
      iconAnchor: [19, 38],
      popupAnchor: [0, -38],
    });
  };

  return (
    <div className="tracking-map-wrapper">
      <div className="tracking-map-header">
        <span className="tracking-map-title">🗺️ Live Route Map</span>
        <span className="tracking-map-status">{statusLabel}</span>
      </div>
      <div className="tracking-map-legend">
        <span className="legend-item"><span className="legend-dot source"></span>🏭 Warehouse (Noida)</span>
        <span className="legend-item"><span className="legend-dot current"></span>📦 Current Location</span>
        <span className="legend-item"><span className="legend-dot dest"></span>📍 Destination</span>
      </div>
      <div ref={containerRef} className="tracking-map-canvas" />
      <p className="tracking-map-note">
        📍 Map status ke hisaab se update hota hai:
        <strong> Shipped</strong> → Noida (warehouse),
        <strong> Out for Delivery</strong> → destination ke paas,
        <strong> Delivered</strong> → customer address.
      </p>
    </div>
  );
};

export default TrackingMap;