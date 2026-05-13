/**
 * API Route: /api/users
 * ============================================================
 * This file handles two types of HTTP requests:
 *
 * GET  /api/users → Returns all registered users from the database
 * POST /api/users → Validates input, sanitizes it, and inserts a new user
 *
 * HOW API ROUTES WORK IN NEXT.JS:
 * Next.js App Router uses file-based routing. This file lives at
 * src/app/api/users/route.ts, which maps to the URL /api/users.
 * Each exported function name (GET, POST, PUT, DELETE) corresponds
 * to an HTTP method. Next.js automatically routes requests to the
 * matching function.
 *
 * WHY WE USE THE SERVER CLIENT HERE:
 * API routes run on the server (never in the browser), so we use
 * the server Supabase client with the service role key. This gives
 * us full database access without RLS restrictions, which is safe
 * because this code never reaches the user's browser.
 * ============================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase";
import validator from "validator";

// ────────────────────────────────────────────────────────────
// GET /api/users — Fetch all users
// ────────────────────────────────────────────────────────────
// A SELECT query reads data from the database without modifying it.
// .select('*') means "give me all columns" for each row.
// .order('created_at', { ascending: false }) sorts newest first.
export async function GET() {
  try {
    const supabase = createServerSupabaseClient();

    // SELECT * FROM users ORDER BY created_at DESC;
    // This reads every row from the "users" table, sorted by creation date.
    const { data, error } = await supabase
      .from("users")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Supabase SELECT error:", error);
      return NextResponse.json(
        { error: "Failed to fetch users" },
        { status: 500 }
      );
    }

    return NextResponse.json({ users: data }, { status: 200 });
  } catch (err) {
    console.error("Unexpected error in GET /api/users:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// ────────────────────────────────────────────────────────────
// Allowed gender values (enum validation)
// ────────────────────────────────────────────────────────────
const ALLOWED_GENDERS = [
  "male",
  "female",
  "non-binary",
  "prefer-not-to-say",
  "other",
];

// ────────────────────────────────────────────────────────────
// Helper: Strip HTML tags from a string
// ────────────────────────────────────────────────────────────
function stripHtml(input: string): string {
  return validator.stripLow(validator.escape(input));
}

// ────────────────────────────────────────────────────────────
// POST /api/users — Create a new user
// ────────────────────────────────────────────────────────────
// An INSERT query adds a new row to the database.
// .insert({...}) creates the row with the provided data.
// .select() after insert returns the newly created row back to us.
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // ──────────────────────────────────────────────────────
    // INPUT SANITIZATION
    // ──────────────────────────────────────────────────────
    // Even though Supabase uses parameterized queries (safe from SQL injection),
    // we sanitize here to prevent stored XSS — malicious HTML saved to the DB
    // could execute when rendered by another user's browser.

    // --- full_name: required, trimmed, no HTML, max 100 chars ---
    if (!body.full_name || typeof body.full_name !== "string") {
      return NextResponse.json(
        { error: "full_name is required" },
        { status: 400 }
      );
    }
    const fullName = validator.trim(body.full_name).substring(0, 100);
    const sanitizedFullName = validator.stripLow(fullName, true);
    if (sanitizedFullName.length === 0) {
      return NextResponse.json(
        { error: "full_name cannot be empty" },
        { status: 400 }
      );
    }

    // --- email: required, must be valid format ---
    if (!body.email || typeof body.email !== "string") {
      return NextResponse.json(
        { error: "email is required" },
        { status: 400 }
      );
    }
    const email = validator.normalizeEmail(validator.trim(body.email)) || "";
    if (!validator.isEmail(email)) {
      return NextResponse.json(
        { error: "Invalid email format" },
        { status: 400 }
      );
    }

    // --- age: optional, must be integer 1–120 if provided ---
    let age: number | null = null;
    if (body.age !== undefined && body.age !== null && body.age !== "") {
      const parsedAge = parseInt(String(body.age), 10);
      if (isNaN(parsedAge) || parsedAge < 1 || parsedAge > 120) {
        return NextResponse.json(
          { error: "Age must be a whole number between 1 and 120" },
          { status: 400 }
        );
      }
      age = parsedAge;
    }

    // --- gender: optional, must be from allowed list if provided ---
    let gender: string | null = null;
    if (body.gender && typeof body.gender === "string") {
      const normalizedGender = validator.trim(body.gender).toLowerCase();
      if (normalizedGender && !ALLOWED_GENDERS.includes(normalizedGender)) {
        return NextResponse.json(
          {
            error: `Gender must be one of: ${ALLOWED_GENDERS.join(", ")}`,
          },
          { status: 400 }
        );
      }
      gender = normalizedGender || null;
    }

    // --- bio: optional, trimmed, no HTML, max 500 chars ---
    let bio: string | null = null;
    if (body.bio && typeof body.bio === "string") {
      bio =
        validator.stripLow(validator.trim(body.bio), true).substring(0, 500) ||
        null;
    }

    // --- hometown: optional, trimmed, no HTML, max 100 chars ---
    let hometown: string | null = null;
    if (body.hometown && typeof body.hometown === "string") {
      hometown =
        validator
          .stripLow(validator.trim(body.hometown), true)
          .substring(0, 100) || null;
    }

    // --- latitude: optional, must be -90 to 90 ---
    let latitude: number | null = null;
    if (body.latitude !== undefined && body.latitude !== null) {
      const lat = parseFloat(String(body.latitude));
      if (isNaN(lat) || lat < -90 || lat > 90) {
        return NextResponse.json(
          { error: "Latitude must be between -90 and 90" },
          { status: 400 }
        );
      }
      latitude = lat;
    }

    // --- longitude: optional, must be -180 to 180 ---
    let longitude: number | null = null;
    if (body.longitude !== undefined && body.longitude !== null) {
      const lng = parseFloat(String(body.longitude));
      if (isNaN(lng) || lng < -180 || lng > 180) {
        return NextResponse.json(
          { error: "Longitude must be between -180 and 180" },
          { status: 400 }
        );
      }
      longitude = lng;
    }

    // --- country: optional, trimmed, no HTML, max 100 chars ---
    let country: string | null = null;
    if (body.country && typeof body.country === "string") {
      country =
        validator
          .stripLow(validator.trim(body.country), true)
          .substring(0, 100) || null;
    }

    // ──────────────────────────────────────────────────────
    // DATABASE INSERT
    // ──────────────────────────────────────────────────────
    // INSERT INTO users (full_name, email, age, ...) VALUES (...);
    // .insert() adds a new row. .select() returns it so we can
    // send the created record back to the client.
    // .single() tells Supabase we expect exactly one row back.
    const supabase = createServerSupabaseClient();

    const { data, error } = await supabase
      .from("users")
      .insert({
        full_name: sanitizedFullName,
        email,
        age,
        gender,
        bio,
        hometown,
        latitude,
        longitude,
        country,
      })
      .select()
      .single();

    if (error) {
      console.error("Supabase INSERT error:", error);

      // Handle duplicate email (unique constraint violation)
      if (error.code === "23505") {
        return NextResponse.json(
          { error: "A user with this email already exists" },
          { status: 409 }
        );
      }

      return NextResponse.json(
        { error: "Failed to create user" },
        { status: 500 }
      );
    }

    return NextResponse.json({ user: data }, { status: 201 });
  } catch (err) {
    console.error("Unexpected error in POST /api/users:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
