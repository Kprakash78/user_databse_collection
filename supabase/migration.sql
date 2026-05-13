-- ============================================================
-- User Registry — Database Migration
-- ============================================================
-- Run this SQL in your Supabase SQL Editor (Dashboard → SQL Editor)
-- to create the required table and security policies.
-- ============================================================

CREATE TABLE users (
  -- UUID: Universally Unique Identifier — a 128-bit random ID that is
  -- virtually guaranteed to be unique across all rows, even across
  -- different databases. Much safer than auto-incrementing integers
  -- because IDs can't be guessed or enumerated.
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- TEXT: A variable-length string with no upper limit (unlike VARCHAR(n)).
  -- NOT NULL means this column must always have a value — the DB will
  -- reject any INSERT that tries to leave it empty.
  full_name   TEXT NOT NULL,

  -- UNIQUE: No two rows can have the same email address.
  -- The database enforces this automatically — if a duplicate INSERT
  -- is attempted, PostgreSQL will return an error.
  email       TEXT UNIQUE NOT NULL,

  -- INTEGER: A whole number (no decimals). We allow NULL here because
  -- age is optional — if the user doesn't provide it, this column
  -- will simply be empty (NULL).
  age         INTEGER,

  -- TEXT for gender allows flexibility (not limited to a fixed set
  -- at the database level — validation happens in the API layer).
  gender      TEXT,

  -- TEXT for longer-form content. The API layer enforces a max length
  -- of 500 characters, but the DB itself doesn't restrict it.
  bio         TEXT,

  -- The user's hometown — either auto-detected from the map pin via
  -- reverse geocoding, or manually typed by the user.
  hometown    TEXT,

  -- DOUBLE PRECISION: A floating-point number with ~15 digits of
  -- precision. Perfect for latitude (-90 to 90) and longitude
  -- (-180 to 180) coordinates.
  latitude    DOUBLE PRECISION,
  longitude   DOUBLE PRECISION,

  -- Country name, auto-detected from map pin or user-typed.
  country     TEXT,

  -- TIMESTAMPTZ: A timestamp WITH time zone. DEFAULT now() means
  -- PostgreSQL will automatically fill this with the current time
  -- when a new row is inserted. The "TZ" part ensures times are
  -- stored in UTC and converted to the viewer's timezone on read.
  created_at  TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- Row Level Security (RLS)
-- ============================================================
-- RLS lets you define WHO can do WHAT on each row. Even if someone
-- has the anon key, they can only perform actions allowed by these
-- policies. Without RLS, the anon key would give full access.

-- Enable RLS on the users table (required before adding policies).
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- SELECT policy: Anyone can read all rows (public registry).
-- "USING (true)" means the condition always passes — no rows are hidden.
CREATE POLICY "Allow public read" ON users
  FOR SELECT
  USING (true);

-- INSERT policy: Anyone can add new rows.
-- "WITH CHECK (true)" means any new row passes validation.
-- In a real app, you'd add conditions here (e.g., only authenticated users).
CREATE POLICY "Allow public insert" ON users
  FOR INSERT
  WITH CHECK (true);
