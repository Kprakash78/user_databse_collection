/**
 * RegistrationLayout Component
 * ============================================================
 * Split layout: form on the left (40%), map on the right (60%).
 * On mobile: map on top, form below.
 *
 * This client component manages the shared state between the
 * MapPicker and RegistrationForm — when the user clicks the map,
 * the location data flows into the form fields.
 * ============================================================
 */

"use client";

import { useState, useMemo, useCallback } from "react";
import dynamic from "next/dynamic";
import RegistrationForm from "@/components/RegistrationForm";
import type { LocationData } from "@/components/MapPicker";

// Dynamic import of MapPicker — SSR disabled for Leaflet
const MapPicker = dynamic(() => import("@/components/MapPicker"), {
  loading: () => (
    <div className="h-full min-h-[400px] rounded-xl bg-slate-800/50 border border-white/10 flex items-center justify-center">
      <div className="flex items-center gap-3 text-slate-400">
        <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
        Loading map...
      </div>
    </div>
  ),
  ssr: false,
});

export default function RegistrationLayout() {
  const [location, setLocation] = useState({
    latitude: null as number | null,
    longitude: null as number | null,
    hometown: "",
    country: "",
  });
  const [isGeocodingLoading, setIsGeocodingLoading] = useState(false);
  const [geocodingFailed, setGeocodingFailed] = useState(false);

  const handleLocationSelect = useCallback((loc: LocationData) => {
    setLocation({
      latitude: loc.latitude,
      longitude: loc.longitude,
      hometown: loc.hometown,
      country: loc.country,
    });
    setGeocodingFailed(!loc.hometown && !loc.country);
  }, []);

  const handleGeocodingStart = useCallback(() => {
    setIsGeocodingLoading(true);
    setGeocodingFailed(false);
  }, []);

  const handleGeocodingEnd = useCallback(() => {
    setIsGeocodingLoading(false);
  }, []);

  const handleGeocodingError = useCallback(() => {
    setIsGeocodingLoading(false);
    setGeocodingFailed(true);
  }, []);

  return (
    <div className="flex flex-col lg:flex-row min-h-[calc(100vh-4rem)] gap-0">
      {/* ── LEFT: Form Panel (scrollable) ── */}
      <div className="w-full lg:w-[42%] xl:w-[38%] lg:max-h-[calc(100vh-4rem)] lg:overflow-y-auto order-2 lg:order-1">
        <div className="p-6 sm:p-8 lg:p-10">
          {/* Header */}
          <div className="mb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 mb-4">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              <span className="text-xs font-medium text-cyan-400 tracking-wide uppercase">
                Open Registry
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-white leading-tight tracking-tight">
              Pin Your{" "}
              <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                Hometown
              </span>
            </h1>
            <p className="mt-3 text-slate-400 leading-relaxed">
              Drop a pin on the map, fill in your details, and join the global
              registry.
            </p>
          </div>

          {/* Form */}
          <div className="glass-card p-6 glow-cyan">
            <RegistrationForm
              location={location}
              isGeocodingLoading={isGeocodingLoading}
              geocodingFailed={geocodingFailed}
            />
          </div>
        </div>
      </div>

      {/* ── RIGHT: Map Panel (sticky) ── */}
      <div className="w-full lg:w-[58%] xl:w-[62%] order-1 lg:order-2 h-[50vh] lg:h-auto lg:sticky lg:top-16 lg:max-h-[calc(100vh-4rem)]">
        <MapPicker
          onLocationSelect={handleLocationSelect}
          onGeocodingStart={handleGeocodingStart}
          onGeocodingEnd={handleGeocodingEnd}
          onGeocodingError={handleGeocodingError}
        />
      </div>
    </div>
  );
}
