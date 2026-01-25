"use client";

import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";
import styles from "./MapView.module.css";

// Fix Leaflet marker icon issue with Next.js
// This is a standard workaround for the marker icon not loading
if (typeof window !== "undefined") {
  // @ts-expect-error - this is the standard Leaflet fix
  delete L.Icon.Default.prototype._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
    iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
    shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  });
}

interface MapViewProps {
  coordinates: {
    latitude: number;
    longitude: number;
  };
  placeName?: string;
}

/**
 * MapView Component
 * Client component that renders an interactive Leaflet map with a marker
 * Must be dynamically imported in parent to avoid SSR issues
 */
export function MapView({ coordinates, placeName = "Location" }: MapViewProps) {
  const { latitude, longitude } = coordinates;

  // Validate coordinates
  if (!latitude || !longitude || isNaN(latitude) || isNaN(longitude)) {
    return (
      <div className={styles.container}>
        <div className={styles.errorMessage}>Invalid coordinates provided</div>
      </div>
    );
  }

  const position: [number, number] = [latitude, longitude];

  return (
    <div className={styles.container}>
      <MapContainer center={position} zoom={13} className={styles.mapContainer}>
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          maxZoom={19}
        />
        <Marker position={position}>
          <Popup>{placeName}</Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}
