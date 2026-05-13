/**
 * Records Page — Password Protected
 * ============================================================
 * This server component checks for the access cookie before
 * showing any data. If the cookie is missing, it renders the
 * password gate instead.
 * ============================================================
 */

import { cookies } from "next/headers";
import { createServerSupabaseClient } from "@/lib/supabase";
import RecordsClient from "./RecordsClient";
import PasswordGate from "./PasswordGate";

export const metadata = {
  title: "Records — User Registry",
  description: "View all registered users and their hometown pins on the map.",
};

export const dynamic = "force-dynamic";

export default async function RecordsPage() {
  // Check if the user has the access cookie
  const cookieStore = await cookies();
  const accessCookie = cookieStore.get("records_access");
  const isAuthorized = accessCookie?.value === "authorized";

  // If not authorized, show the password gate
  if (!isAuthorized) {
    return <PasswordGate />;
  }

  // ── Authorized — fetch and display records ──
  let users: Record<string, unknown>[] = [];
  let error: string | null = null;

  try {
    const supabase = createServerSupabaseClient();

    // Server components can query the DB directly — no need to go through
    // our own API route. Calling our own API from a server component adds
    // an unnecessary extra HTTP round-trip.
    const { data, error: dbError } = await supabase
      .from("users")
      .select("*")
      .order("created_at", { ascending: false });

    if (dbError) {
      console.error("Supabase query error:", dbError);
      error = "Failed to load users. Please check your database connection.";
    } else {
      users = data || [];
    }
  } catch (err) {
    console.error("Unexpected error loading records:", err);
    error = "Failed to connect to the database.";
  }

  return (
    <div className="min-h-screen">
      {/* ── Header Section ── */}
      <section className="relative overflow-hidden py-12 sm:py-16">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-10 right-1/3 w-64 h-64 bg-cyan-500/8 rounded-full blur-3xl" />
          <div className="absolute bottom-5 left-1/3 w-80 h-80 bg-blue-600/8 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
                Registered{" "}
                <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                  Users
                </span>
              </h1>
              <p className="mt-2 text-slate-400 text-lg">
                Everyone who&apos;s pinned their hometown on the map
              </p>
            </div>

            {/* Stats */}
            <div className="flex items-center gap-3">
              <div className="glass-card px-4 py-2.5 flex items-center gap-2">
                <span className="text-2xl font-bold text-cyan-400">
                  {users.length}
                </span>
                <span className="text-sm text-slate-400">
                  {users.length === 1 ? "User" : "Users"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Content ── */}
      <section className="pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {error ? (
            <div className="glass-card p-8 text-center">
              <div className="text-red-400 text-lg font-medium mb-2">
                ⚠️ Error
              </div>
              <p className="text-slate-400">{error}</p>
              <p className="text-sm text-slate-500 mt-4">
                Make sure your Supabase environment variables are configured in{" "}
                <code className="text-cyan-400">.env.local</code>
              </p>
            </div>
          ) : users.length === 0 ? (
            <div className="glass-card p-12 text-center">
              <div className="text-5xl mb-4">🌍</div>
              <h2 className="text-xl font-semibold text-white mb-2">
                No users yet
              </h2>
              <p className="text-slate-400">
                Be the first to{" "}
                <a href="/" className="text-cyan-400 hover:underline">
                  register and pin your hometown
                </a>
                !
              </p>
            </div>
          ) : (
            <RecordsClient users={JSON.parse(JSON.stringify(users))} />
          )}
        </div>
      </section>
    </div>
  );
}
