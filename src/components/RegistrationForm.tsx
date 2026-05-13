/**
 * RegistrationForm Component
 * ============================================================
 * Collects user details and submits them to POST /api/users.
 * In the split layout, the MapPicker lives beside this form (not inside it).
 * Location data is passed in via props from the parent RegistrationLayout.
 * ============================================================
 */

"use client";

import { useState, useEffect } from "react";

// ────────────────────────────────────────────────────────────
// Types
// ────────────────────────────────────────────────────────────
interface LocationInput {
  latitude: number | null;
  longitude: number | null;
  hometown: string;
  country: string;
}

interface FormData {
  full_name: string;
  email: string;
  age: string;
  gender: string;
  bio: string;
  hometown: string;
  latitude: number | null;
  longitude: number | null;
  country: string;
}

interface RegistrationFormProps {
  location: LocationInput;
  isGeocodingLoading: boolean;
  geocodingFailed: boolean;
}

const ALLOWED_GENDERS = [
  { value: "", label: "Select gender (optional)" },
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "non-binary", label: "Non-binary" },
  { value: "prefer-not-to-say", label: "Prefer not to say" },
  { value: "other", label: "Other" },
];

const initialFormData: FormData = {
  full_name: "",
  email: "",
  age: "",
  gender: "",
  bio: "",
  hometown: "",
  latitude: null,
  longitude: null,
  country: "",
};

export default function RegistrationForm({
  location,
  isGeocodingLoading,
  geocodingFailed,
}: RegistrationFormProps) {
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>(
    {}
  );

  // Sync location from map into form data
  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      latitude: location.latitude,
      longitude: location.longitude,
      hometown: location.hometown || prev.hometown,
      country: location.country || prev.country,
    }));
  }, [location]);

  // ──────────────────────────────────────────────────────────
  // Handle form field changes
  // ──────────────────────────────────────────────────────────
  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof FormData]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  // ──────────────────────────────────────────────────────────
  // Client-side validation
  // ──────────────────────────────────────────────────────────
  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof FormData, string>> = {};

    if (!formData.full_name.trim()) {
      newErrors.full_name = "Full name is required";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (formData.age) {
      const ageNum = parseInt(formData.age, 10);
      if (isNaN(ageNum) || ageNum < 1 || ageNum > 120) {
        newErrors.age = "Age must be between 1 and 120";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ──────────────────────────────────────────────────────────
  // Submit form to API
  // ──────────────────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitResult(null);

    if (!validate()) return;

    setIsSubmitting(true);

    try {
      const payload = {
        ...formData,
        age: formData.age ? parseInt(formData.age, 10) : null,
      };

      const response = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        setSubmitResult({
          type: "error",
          message: result.error || "Something went wrong",
        });
      } else {
        setSubmitResult({
          type: "success",
          message: `Welcome, ${result.user.full_name}! You've been registered successfully.`,
        });
        setFormData(initialFormData);
      }
    } catch {
      setSubmitResult({
        type: "error",
        message: "Network error — please try again",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // ──────────────────────────────────────────────────────────
  // Input styling helper
  // ──────────────────────────────────────────────────────────
  const inputClass = (field: keyof FormData) =>
    `w-full bg-slate-800/50 border ${
      errors[field] ? "border-red-500/50" : "border-white/10"
    } rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-all duration-200`;

  return (
    <form onSubmit={handleSubmit} id="registration-form" className="space-y-6">
      {/* Success / Error Banner */}
      {submitResult && (
        <div
          className={`p-4 rounded-xl border ${
            submitResult.type === "success"
              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
              : "bg-red-500/10 border-red-500/30 text-red-400"
          }`}
        >
          <p className="text-sm font-medium">{submitResult.message}</p>
        </div>
      )}

      {/* Full Name */}
      <div className="space-y-2">
        <label htmlFor="full_name" className="text-sm font-medium text-slate-300">
          Full Name <span className="text-red-400">*</span>
        </label>
        <input
          type="text"
          id="full_name"
          name="full_name"
          value={formData.full_name}
          onChange={handleChange}
          placeholder="John Doe"
          className={inputClass("full_name")}
          maxLength={100}
        />
        {errors.full_name && (
          <p className="text-xs text-red-400">{errors.full_name}</p>
        )}
      </div>

      {/* Email */}
      <div className="space-y-2">
        <label htmlFor="email" className="text-sm font-medium text-slate-300">
          Email <span className="text-red-400">*</span>
        </label>
        <input
          type="email"
          id="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="john@example.com"
          className={inputClass("email")}
        />
        {errors.email && (
          <p className="text-xs text-red-400">{errors.email}</p>
        )}
      </div>

      {/* Age + Gender row */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label htmlFor="age" className="text-sm font-medium text-slate-300">
            Age
          </label>
          <input
            type="number"
            id="age"
            name="age"
            value={formData.age}
            onChange={handleChange}
            placeholder="25"
            min={1}
            max={120}
            className={inputClass("age")}
          />
          {errors.age && (
            <p className="text-xs text-red-400">{errors.age}</p>
          )}
        </div>

        <div className="space-y-2">
          <label htmlFor="gender" className="text-sm font-medium text-slate-300">
            Gender
          </label>
          <select
            id="gender"
            name="gender"
            value={formData.gender}
            onChange={handleChange}
            className={inputClass("gender")}
          >
            {ALLOWED_GENDERS.map((g) => (
              <option key={g.value} value={g.value}>
                {g.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Bio */}
      <div className="space-y-2">
        <label htmlFor="bio" className="text-sm font-medium text-slate-300">
          Bio
        </label>
        <textarea
          id="bio"
          name="bio"
          value={formData.bio}
          onChange={handleChange}
          placeholder="Tell us about yourself..."
          rows={3}
          maxLength={500}
          className={`${inputClass("bio")} resize-none`}
        />
        <p className="text-xs text-slate-500">{formData.bio.length}/500</p>
      </div>

      {/* Hometown + Country (synced from map) */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label htmlFor="hometown" className="text-sm font-medium text-slate-300">
            Hometown
          </label>
          <div className="relative">
            <input
              type="text"
              id="hometown"
              name="hometown"
              value={formData.hometown}
              onChange={handleChange}
              placeholder={isGeocodingLoading ? "Detecting..." : "Your hometown"}
              disabled={isGeocodingLoading}
              className={`${inputClass("hometown")} ${isGeocodingLoading ? "opacity-60" : ""}`}
              maxLength={100}
            />
            {isGeocodingLoading && (
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                <svg className="animate-spin h-4 w-4 text-cyan-400" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              </div>
            )}
          </div>
          {geocodingFailed && (
            <p className="text-xs text-amber-400">Could not detect — type manually</p>
          )}
        </div>

        <div className="space-y-2">
          <label htmlFor="country" className="text-sm font-medium text-slate-300">
            Country
          </label>
          <div className="relative">
            <input
              type="text"
              id="country"
              name="country"
              value={formData.country}
              onChange={handleChange}
              placeholder={isGeocodingLoading ? "Detecting..." : "Your country"}
              disabled={isGeocodingLoading}
              className={`${inputClass("country")} ${isGeocodingLoading ? "opacity-60" : ""}`}
              maxLength={100}
            />
            {isGeocodingLoading && (
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                <svg className="animate-spin h-4 w-4 text-cyan-400" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Coordinates display */}
      {formData.latitude !== null && formData.longitude !== null && (
        <div className="flex items-center gap-3 px-4 py-2 bg-slate-800/50 rounded-xl border border-white/10 text-sm">
          <span className="text-slate-400">📍</span>
          <span className="text-cyan-400 font-mono text-xs">
            {formData.latitude.toFixed(4)}, {formData.longitude.toFixed(4)}
          </span>
        </div>
      )}

      {/* Submit */}
      <button
        type="submit"
        id="submit-registration"
        disabled={isSubmitting}
        className="w-full py-3.5 px-6 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold rounded-xl shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 hover:from-cyan-400 hover:to-blue-500 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isSubmitting ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Registering...
          </span>
        ) : (
          "Register"
        )}
      </button>
    </form>
  );
}
