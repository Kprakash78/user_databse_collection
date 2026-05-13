/**
 * UserCard Component
 * ============================================================
 * Displays a single registered user's information in a styled
 * glass-morphism card with subtle hover effects.
 * ============================================================
 */

// ────────────────────────────────────────────────────────────
// Types matching the database schema
// ────────────────────────────────────────────────────────────
export interface User {
  id: string;
  full_name: string;
  email: string;
  age: number | null;
  gender: string | null;
  bio: string | null;
  hometown: string | null;
  latitude: number | null;
  longitude: number | null;
  country: string | null;
  created_at: string;
}

interface UserCardProps {
  user: User;
}

export default function UserCard({ user }: UserCardProps) {
  const formattedDate = new Date(user.created_at).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  // Generate initials for avatar
  const initials = user.full_name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .substring(0, 2);

  // Generate a consistent color based on the user's name
  const hue =
    user.full_name.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0) %
    360;

  return (
    <div
      id={`user-card-${user.id}`}
      className="group relative bg-slate-800/40 backdrop-blur-sm border border-white/10 rounded-2xl p-5 hover:bg-slate-800/60 hover:border-white/20 transition-all duration-300 hover:shadow-lg hover:shadow-cyan-500/5"
    >
      <div className="flex items-start gap-4">
        {/* Avatar */}
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-sm shrink-0 shadow-lg"
          style={{
            background: `linear-gradient(135deg, hsl(${hue}, 70%, 50%), hsl(${hue + 40}, 70%, 40%))`,
          }}
        >
          {initials}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-white font-semibold truncate">
              {user.full_name}
            </h3>
            <span className="text-xs text-slate-500 shrink-0">
              {formattedDate}
            </span>
          </div>

          <p className="text-sm text-slate-400 truncate">{user.email}</p>

          {/* Details row */}
          <div className="flex flex-wrap items-center gap-2 mt-2">
            {user.age && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs bg-slate-700/50 text-slate-300 border border-white/5">
                {user.age} yrs
              </span>
            )}
            {user.gender && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs bg-slate-700/50 text-slate-300 border border-white/5 capitalize">
                {user.gender}
              </span>
            )}
            {user.hometown && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                📍 {user.hometown}
                {user.country ? `, ${user.country}` : ""}
              </span>
            )}
          </div>

          {/* Bio */}
          {user.bio && (
            <p className="text-sm text-slate-400 mt-3 line-clamp-2">
              {user.bio}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
