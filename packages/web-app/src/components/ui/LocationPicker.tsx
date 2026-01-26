"use client";

import L from "leaflet";
import "leaflet/dist/leaflet.css";
import dynamic from "next/dynamic";
import { MapContainer, Marker, TileLayer, useMapEvents } from "react-leaflet";
import { Coordinates } from "@/domain/Coordinates";
import styles from "./LocationPicker.module.css";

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

interface LocationPickerProps {
  value: Coordinates | null;
  onChange: (coords: Coordinates) => void;
}

/**
 * MapClickHandler Component
 * Encapsulates click event logic for the map
 * Handles single marker placement and coordinate extraction
 */
function MapClickHandler({ onChange }: { onChange: (coords: Coordinates) => void }) {
  useMapEvents({
    click(e) {
      const { lat, lng } = e.latlng;
      const coords = Coordinates.create(lat, lng);
      onChange(coords);
    },
  });
  return null;
}

/**
 * LocationPicker Component
 * Interactive map picker for selecting location coordinates
 * Users click on the map to set a marker and update form coordinates
 */
function LocationPickerContent({ value, onChange }: LocationPickerProps) {
  // Default to world center if no coordinates provided
  const position: [number, number] = value ? [value.latitude, value.longitude] : [20, 0];
  const defaultZoom = value ? 13 : 2;

  return (
    <div className={styles.container}>
      <div className={styles.mapWrapper}>
        <MapContainer center={position} zoom={defaultZoom} className={styles.mapContainer}>
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            maxZoom={19}
          />
          <MapClickHandler onChange={onChange} />
          {value && <Marker position={[value.latitude, value.longitude]} />}
        </MapContainer>
      </div>
      {value && (
        <div className={styles.coordinates}>
          <span>
            📍 {value.latitude.toFixed(4)}, {value.longitude.toFixed(4)}
          </span>
        </div>
      )}
    </div>
  );
}

// Dynamically import the component to avoid SSR issues
export const LocationPicker = dynamic(() => Promise.resolve(LocationPickerContent), {
  ssr: false,
  loading: () => <div className={styles.container}>Loading map...</div>,
});
