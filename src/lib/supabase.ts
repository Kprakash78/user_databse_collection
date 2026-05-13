/**
 * Supabase Client Configuration
 * ============================================================
 * We maintain TWO separate Supabase clients for security:
 *
 * 1. BROWSER CLIENT (createBrowserClient)
 *    - Uses NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY
 *    - These variables are prefixed with NEXT_PUBLIC_ so Next.js bundles
 *      them into the client-side JavaScript (visible in the browser)
 *    - The anon key is intentionally public — it's like a "guest pass"
 *      that can only do what Row Level Security (RLS) policies allow
 *    - Used in: React components marked with "use client"
 *
 * 2. SERVER CLIENT (createServerClient)
 *    - Uses SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (no NEXT_PUBLIC_ prefix)
 *    - These variables are NEVER sent to the browser — they exist only
 *      on the server (API routes, server components, middleware)
 *    - The service role key BYPASSES all RLS policies — it has full,
 *      unrestricted access to every table. Think of it as the "master key"
 *    - Used in: API route handlers (src/app/api/...) and server components
 *
 * WHY THE SEPARATION MATTERS:
 * If we used the service role key in the browser, anyone could inspect
 * their browser's network tab, copy the key, and bypass all security
 * policies to read, modify, or delete any data in the database.
 * ============================================================
 */

import { createClient, SupabaseClient } from "@supabase/supabase-js";

// ────────────────────────────────────────────────────────────
// Browser Client — for use in client components ("use client")
// ────────────────────────────────────────────────────────────
export function createBrowserSupabaseClient(): SupabaseClient {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY. " +
      "Check your .env.local file."
    );
  }

  // anon key is intentionally public — RLS enforces access control
  return createClient(supabaseUrl, supabaseAnonKey);
}

// ────────────────────────────────────────────────────────────
// Server Client — for use in API routes & server components
// ────────────────────────────────────────────────────────────
// PRIORITY: Uses service role key if available (bypasses RLS, full access).
// FALLBACK: Uses NEXT_PUBLIC_ anon key if service role key isn't set.
//           This works because our RLS policies allow public SELECT & INSERT.
//           The anon key is safe to use server-side — it's just less powerful.
//
// For Vercel deployment, you only NEED these 2 variables:
//   NEXT_PUBLIC_SUPABASE_URL
//   NEXT_PUBLIC_SUPABASE_ANON_KEY
//
// Optionally add these 2 for full server-side DB access:
//   SUPABASE_URL
//   SUPABASE_SERVICE_ROLE_KEY
// ────────────────────────────────────────────────────────────
export function createServerSupabaseClient(): SupabaseClient {
  // Try server-only variables first (more privileged)
  const supabaseUrl =
    process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    throw new Error(
      "Missing Supabase credentials. Set at minimum: " +
      "NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY " +
      "in your .env.local file (or Vercel environment variables)."
    );
  }

  // If using service role key, it bypasses RLS — only safe on the server.
  // If falling back to anon key, RLS policies still apply (public read/insert).
  return createClient(supabaseUrl, supabaseKey);
}
