/**
 * RecordsClient — Client-side wrapper for Records page
 * ============================================================
 * This client component handles:
 *   - Dynamically loading the UsersMap (SSR-disabled)
 *   - Client-side search/filter of the user list
 *   - Rendering UserCard components
 *
 * The parent (records/page.tsx) is a server component that fetches
 * data directly from Supabase and passes it here as a prop.
 * ============================================================
 */

"use client";

import { useState, useMemo } from "react";
import dynamic from "next/dynamic";
import UserCard from "@/components/UserCard";
import type { User } from "@/components/UserCard";

interface RecordsClientProps {
  users: User[];
}

// Dynamically import UsersMap with SSR disabled (Leaflet needs window)
const UsersMap = dynamic(() => import("@/components/UsersMap"), {
  loading: () => (
    <div className="h-[450px] rounded-xl bg-slate-800/50 border border-white/10 flex items-center justify-center">
      <div className="flex items-center gap-3 text-slate-400">
        <svg
          className="animate-spin h-5 w-5"
          viewBox="0 0 24 24"
          fill="none"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
          />
        </svg>
        Loading map...
      </div>
    </div>
  ),
  ssr: false,
});

export default function RecordsClient({ users }: RecordsClientProps) {
  const [searchQuery, setSearchQuery] = useState("");

  // Filter users by name, email, hometown, or country
  const filteredUsers = useMemo(() => {
    if (!searchQuery.trim()) return users;
    const query = searchQuery.toLowerCase();
    return users.filter(
      (u) =>
        u.full_name.toLowerCase().includes(query) ||
        u.email.toLowerCase().includes(query) ||
        (u.hometown && u.hometown.toLowerCase().includes(query)) ||
        (u.country && u.country.toLowerCase().includes(query))
    );
  }, [users, searchQuery]);

  return (
    <div className="space-y-8 animate-in">
      {/* Map */}
      <UsersMap users={users} />

      {/* Search */}
      <div className="relative">
        <svg
          className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
        <input
          type="text"
          id="search-users"
          placeholder="Search by name, email, hometown, or country..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-slate-800/50 border border-white/10 rounded-xl pl-12 pr-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-all"
        />
        {searchQuery && (
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-slate-500">
            {filteredUsers.length} result{filteredUsers.length !== 1 ? "s" : ""}
          </span>
        )}
      </div>

      {/* User Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 stagger-children">
        {filteredUsers.map((user) => (
          <UserCard key={user.id} user={user} />
        ))}
      </div>

      {filteredUsers.length === 0 && searchQuery && (
        <div className="glass-card p-8 text-center">
          <p className="text-slate-400">
            No users match &ldquo;
            <span className="text-cyan-400">{searchQuery}</span>&rdquo;
          </p>
        </div>
      )}
    </div>
  );
}
