/*
# Create profiles table (plan/tier per user)

1. New Tables
   - `profiles`
     - `id` (uuid, primary key, default auth.uid(), references auth.users ON DELETE CASCADE)
     - `plan` (text, not null, default 'free', CHECK in ('free','pro','lifetime'))
     - `created_at` (timestamptz, default now())
     - `updated_at` (timestamptz, default now())
   - One row per user: the id IS the user id, so duplicates are impossible.

2. Security
   - Enable RLS on `profiles`.
   - Grant SELECT, INSERT, UPDATE, DELETE to `authenticated` only.
   - Owner-scoped CRUD: users can only read/write their own profile row.
   - The id defaults to auth.uid() so a client insert without an id still
     passes the INSERT WITH CHECK (auth.uid() = id).
   - Note: `plan` is gated server-side later (when Stripe is connected, plan
     changes will only be written by trusted server code). Until real billing
     exists, the column simply defaults to 'free' for everyone.

3. Important Notes
   - The frontend hook inserts a row on first access if none exists.
   - Migration is idempotent: IF NOT EXISTS + DROP POLICY IF EXISTS.
*/

CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  plan text NOT NULL DEFAULT 'free' CHECK (plan IN ('free', 'pro', 'lifetime')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON profiles TO authenticated;

DROP POLICY IF EXISTS "select_own_profile" ON profiles;
CREATE POLICY "select_own_profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "insert_own_profile" ON profiles;
CREATE POLICY "insert_own_profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "update_own_profile" ON profiles;
CREATE POLICY "update_own_profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "delete_own_profile" ON profiles;
CREATE POLICY "delete_own_profile"
  ON profiles FOR DELETE
  TO authenticated
  USING (auth.uid() = id);
