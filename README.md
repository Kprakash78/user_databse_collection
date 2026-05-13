# User Registry — Pin Your Hometown 🌍

A full-stack web app where users register their details and pin their hometown on an interactive world map. Built with **Next.js 14**, **Supabase** (PostgreSQL), and **Leaflet** maps.

![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=nextdotjs)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ecf8e?logo=supabase)
![Leaflet](https://img.shields.io/badge/Leaflet-Maps-199900?logo=leaflet)
![Deploy](https://img.shields.io/badge/Deploy-Vercel-000?logo=vercel)

## Features

- 📝 **Registration form** — Collect name, email, age, gender, bio
- 🗺️ **Interactive map** — Click to drop a pin on your hometown
- 🌐 **Reverse geocoding** — Auto-detects city/country from pin location
- 📊 **Records page** — View all users with their pins on a world map
- 🔍 **Search & filter** — Find users by name, email, hometown, or country
- 🛡️ **Input sanitization** — XSS prevention on all text fields
- 🌙 **Dark theme** — Premium glass-morphism design

---

## Quick Start

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd user-registry-map
```

### 2. Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a free account
2. Click **New Project** and give it a name
3. Wait for the project to finish provisioning
4. Go to **SQL Editor** in the sidebar
5. Copy the contents of `supabase/migration.sql` and paste it in the editor
6. Click **Run** to create the `users` table

### 3. Get Your Credentials

In your Supabase dashboard:

1. Go to **Settings → API**
2. Copy the **Project URL** (looks like `https://abc123.supabase.co`)
3. Copy the **anon/public** key (under "Project API keys")
4. Copy the **service_role** key (click "Reveal" — keep this secret!)

### 4. Set Environment Variables

```bash
cp .env.example .env.local
```

Edit `.env.local` with your real values:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOi...
```

### 5. Install & Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Understanding Environment Variables

Environment variables are configuration values stored **outside** your source code. They're used for secrets (API keys, passwords) so you don't accidentally commit them to Git.

### `NEXT_PUBLIC_` prefix = Browser-visible

| Variable | Where it runs | Who can see it |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Browser + Server | **Everyone** (bundled into client JS) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Browser + Server | **Everyone** (bundled into client JS) |

Variables prefixed with `NEXT_PUBLIC_` are included in the JavaScript bundle sent to the browser. Anyone can open DevTools → Network tab and see these values.

**Why is this OK?** The anon key is safe to expose because Supabase **Row Level Security (RLS)** policies restrict what it can do. Our RLS policies only allow public `SELECT` and `INSERT` — the anon key can't `DELETE` or `UPDATE` anything.

### Non-prefixed = Server-only (secret)

| Variable | Where it runs | Who can see it |
|---|---|---|
| `SUPABASE_URL` | Server only | **Only your server code** |
| `SUPABASE_SERVICE_ROLE_KEY` | Server only | **Only your server code** |

These variables are **never** sent to the browser. They only exist in API routes, server components, and middleware.

**The service role key bypasses ALL RLS policies** — it can read, write, and delete anything in the database. If this key leaks, anyone could destroy your data. **Never use it in client-side code.**

### Summary

```
NEXT_PUBLIC_* → Safe to expose (RLS protects the data)
No prefix     → SECRET (bypasses security, server-only)
```

---

## Deploy to Vercel

### 1. Push to GitHub

```bash
git add .
git commit -m "Initial commit"
git push origin main
```

### 2. Import to Vercel

1. Go to [vercel.com](https://vercel.com) and sign in
2. Click **Add New → Project**
3. Import your GitHub repository
4. Vercel will auto-detect Next.js

### 3. Add Environment Variables

In the Vercel project settings, add all four variables:

| Name | Value |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://your-project.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `eyJ...` |
| `SUPABASE_URL` | `https://your-project.supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY` | `eyJ...` |

### 4. Deploy

Click **Deploy** — Vercel will build and deploy your app automatically.

---

## Project Structure

```
src/
├── app/
│   ├── api/users/route.ts    ← API endpoints (GET + POST)
│   ├── records/
│   │   ├── page.tsx           ← Records page (server component)
│   │   └── RecordsClient.tsx  ← Client-side map + search
│   ├── globals.css            ← Design system
│   ├── layout.tsx             ← Root layout + navbar
│   └── page.tsx               ← Home page + registration form
├── components/
│   ├── MapPicker.tsx          ← Interactive map (click to pin)
│   ├── Navbar.tsx             ← Navigation bar
│   ├── RegistrationForm.tsx   ← Form with validation
│   ├── UserCard.tsx           ← User display card
│   └── UsersMap.tsx           ← All-users map view
├── lib/
│   └── supabase.ts            ← Supabase client setup (browser + server)
supabase/
└── migration.sql              ← Database schema
```

---

## Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | Next.js 14 (App Router) | React framework with SSR |
| Styling | Tailwind CSS | Utility-first CSS |
| Map | react-leaflet + Leaflet.js | Interactive maps |
| Database | Supabase (PostgreSQL) | Cloud database + auth |
| Validation | validator.js | Input sanitization |
| Deployment | Vercel | Serverless hosting |

---

## License

MIT — use it however you want.
