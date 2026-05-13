/**
 * UsersMap Component
 * ============================================================
 * Displays all registered users as pins on a world map.
 * Each marker has a popup showing the user's details.
 *
 * Like MapPicker, this must be loaded via next/dynamic with ssr: false
 * because Leaflet requires the browser's window object.
 * ============================================================
 */

"use client";

import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet-defaulticon-compatibility/dist/leaflet-defaulticon-compatibility.css";
import "leaflet-defaulticon-compatibility";
import type { User } from "@/components/UserCard";

interface UsersMapProps {
  users: User[];
}

// Custom marker icon
const userIcon = new L.Icon({
  iconUrl:
    "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

export default function UsersMap({ users }: UsersMapProps) {
  // Filter users that have valid coordinates
  const usersWithCoords = users.filter(
    (u) => u.latitude !== null && u.longitude !== null
  );

  return (
    <div className="rounded-xl overflow-hidden border border-white/10 shadow-xl">
      <MapContainer
        center={[20, 0]}
        zoom={2}
        style={{ height: "450px", width: "100%" }}
        className="z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />
        {usersWithCoords.map((user) => (
          <Marker
            key={user.id}
            position={[user.latitude!, user.longitude!]}
            icon={userIcon}
          >
            <Popup>
              <div className="text-sm min-w-[180px]">
                <p className="font-bold text-slate-900">{user.full_name}</p>
                <p className="text-slate-600">{user.email}</p>
                {user.hometown && (
                  <p className="text-slate-500 mt-1">
                    📍 {user.hometown}
                    {user.country ? `, ${user.country}` : ""}
                  </p>
                )}
                {user.bio && (
                  <p className="text-slate-500 mt-1 text-xs italic">
                    &ldquo;{user.bio.substring(0, 100)}
                    {user.bio.length > 100 ? "..." : ""}&rdquo;
                  </p>
                )}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Stats bar */}
      <div className="bg-slate-800/80 px-4 py-2 flex items-center justify-between text-sm border-t border-white/5">
        <span className="text-slate-400">
          {usersWithCoords.length} of {users.length} users have map pins
        </span>
        <span className="text-cyan-400 font-mono text-xs">
          🌍 {users.length} total registered
        </span>
      </div>
    </div>
  );
}
