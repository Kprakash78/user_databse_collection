/**
 * MapPicker Component
 * ============================================================
 * An interactive map where users click to drop a pin on their hometown.
 * When a pin is dropped, the component:
 *   1. Captures the latitude and longitude
 *   2. Reverse-geocodes the coordinates via Nominatim (OpenStreetMap)
 *   3. Calls the parent's onLocationSelect callback with the results
 *
 * IMPORTANT: This component must be loaded with next/dynamic and ssr: false
 * because Leaflet requires the browser's `window` object, which doesn't
 * exist during server-side rendering.
 *
 * NOMINATIM USAGE POLICY:
 * - Must include a User-Agent header identifying the application
 * - Must not make more than 1 request per second
 * - We use a 600ms debounce to respect this rate limit
 * ============================================================
 */

"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet-defaulticon-compatibility/dist/leaflet-defaulticon-compatibility.css";
import "leaflet-defaulticon-compatibility";

// ────────────────────────────────────────────────────────────
// Types
// ────────────────────────────────────────────────────────────
export interface LocationData {
  latitude: number;
  longitude: number;
  hometown: string;
  country: string;
}

interface MapPickerProps {
  onLocationSelect: (location: LocationData) => void;
  onGeocodingStart?: () => void;
  onGeocodingEnd?: () => void;
  onGeocodingError?: () => void;
  initialPosition?: [number, number];
}

// ────────────────────────────────────────────────────────────
// Custom marker icon (cyan pin for our dark theme)
// ────────────────────────────────────────────────────────────
const customIcon = new L.Icon({
  iconUrl:
    "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

// ────────────────────────────────────────────────────────────
// Inner component that listens for map click events
// ────────────────────────────────────────────────────────────
function MapClickHandler({
  onMapClick,
}: {
  onMapClick: (lat: number, lng: number) => void;
}) {
  useMapEvents({
    click(e) {
      onMapClick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

// ────────────────────────────────────────────────────────────
// Helper: Tells Leaflet to recalculate when container resizes
// ────────────────────────────────────────────────────────────
function InvalidateSize() {
  const map = useMapEvents({});
  useEffect(() => {
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 350);
    return () => clearTimeout(timer);
  });
  return null;
}

// ────────────────────────────────────────────────────────────
// Main MapPicker Component
// ────────────────────────────────────────────────────────────
export default function MapPicker({
  onLocationSelect,
  onGeocodingStart,
  onGeocodingEnd,
  onGeocodingError,
  initialPosition = [20, 0],
}: MapPickerProps) {
  const [markerPos, setMarkerPos] = useState<[number, number] | null>(null);

  // Ref for debounce timer — useRef persists across renders without
  // causing re-renders (unlike useState). We use this to implement
  // the 600ms debounce for Nominatim API calls.
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ──────────────────────────────────────────────────────────
  // Reverse geocode a lat/lng pair using Nominatim
  // ──────────────────────────────────────────────────────────
  const reverseGeocode = useCallback(
    async (lat: number, lng: number) => {
      onGeocodingStart?.();

      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`,
          {
            headers: {
              // Required by Nominatim usage policy — identify your app
              "User-Agent":
                "UserRegistryApp/1.0 (user-registry@example.com)",
            },
          }
        );

        if (!response.ok) {
          throw new Error(`Nominatim returned ${response.status}`);
        }

        const data = await response.json();

        // Extract city/town/village from the address object
        const address = data.address || {};
        const hometown =
          address.city ||
          address.town ||
          address.village ||
          address.hamlet ||
          address.county ||
          "";

        const country = address.country || "";

        onLocationSelect({
          latitude: lat,
          longitude: lng,
          hometown,
          country,
        });

        onGeocodingEnd?.();
      } catch (error) {
        console.error("Reverse geocoding failed:", error);

        onLocationSelect({
          latitude: lat,
          longitude: lng,
          hometown: "",
          country: "",
        });

        onGeocodingError?.();
      }
    },
    [onLocationSelect, onGeocodingStart, onGeocodingEnd, onGeocodingError]
  );

  // ──────────────────────────────────────────────────────────
  // Handle map click with debounce
  // ──────────────────────────────────────────────────────────
  const handleMapClick = useCallback(
    (lat: number, lng: number) => {
      setMarkerPos([lat, lng]);

      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }

      debounceTimer.current = setTimeout(() => {
        reverseGeocode(lat, lng);
      }, 600);
    },
    [reverseGeocode]
  );

  return (
    <div className="relative h-full w-full rounded-xl overflow-hidden border border-white/10 shadow-xl">
      {/* Instruction overlay */}
      {!markerPos && (
        <div className="absolute inset-0 z-[1000] flex items-center justify-center pointer-events-none">
          <div className="bg-slate-900/80 backdrop-blur-sm px-5 py-3 rounded-xl border border-white/10 text-sm text-slate-300 animate-pulse">
            📍 Click anywhere to pin your hometown
          </div>
        </div>
      )}

      {/* Coordinates badge */}
      {markerPos && (
        <div className="absolute top-3 left-3 z-[1000] bg-slate-900/80 backdrop-blur-sm px-3 py-1.5 rounded-lg border border-white/10 text-xs text-cyan-400 font-mono">
          📍 {markerPos[0].toFixed(4)}, {markerPos[1].toFixed(4)}
        </div>
      )}

      <MapContainer
        center={initialPosition}
        zoom={2}
        style={{ height: "100%", width: "100%" }}
        className="z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />
        <MapClickHandler onMapClick={handleMapClick} />
        <InvalidateSize />
        {markerPos && (
          <Marker position={markerPos} icon={customIcon}>
            <Popup>
              <span className="text-sm font-medium">
                {markerPos[0].toFixed(4)}, {markerPos[1].toFixed(4)}
              </span>
            </Popup>
          </Marker>
        )}
      </MapContainer>
    </div>
  );
}
