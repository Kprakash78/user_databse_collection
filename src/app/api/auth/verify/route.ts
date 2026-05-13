/**
 * API Route: /api/auth/verify
 * ============================================================
 * Simple password verification for the Records page.
 * Compares the submitted password against RECORDS_PASSWORD env var.
 * If correct, sets an HTTP-only cookie so the user stays logged in.
 * ============================================================
 */

import { NextRequest, NextResponse } from "next/server";

// Cookie name and duration (30 minutes)
const COOKIE_NAME = "records_access";
const COOKIE_MAX_AGE = 60 * 30; // 30 minutes in seconds

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { password } = body;

    const correctPassword = process.env.RECORDS_PASSWORD;

    if (!correctPassword) {
      // If no password is set, deny all access and warn the admin
      console.error(
        "RECORDS_PASSWORD is not set in environment variables. " +
          "Add it to .env.local to enable records page access."
      );
      return NextResponse.json(
        { error: "Records access is not configured" },
        { status: 500 }
      );
    }

    if (!password || password !== correctPassword) {
      return NextResponse.json(
        { error: "Incorrect password" },
        { status: 401 }
      );
    }

    // Password correct — set an HTTP-only cookie
    // HTTP-only means JavaScript can't read it (prevents XSS theft)
    const response = NextResponse.json({ success: true }, { status: 200 });

    response.cookies.set(COOKIE_NAME, "authorized", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: COOKIE_MAX_AGE,
      path: "/",
    });

    return response;
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
