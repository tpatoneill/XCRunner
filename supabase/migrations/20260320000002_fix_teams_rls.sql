-- Drop and recreate ALL insert/update policies to be permissive for authenticated users
-- The issue: even WITH CHECK (true), Supabase may require the role to match

-- Teams: allow any authenticated user to insert and update
DROP POLICY IF EXISTS "teams_insert" ON teams;
CREATE POLICY "teams_insert" ON teams
  FOR INSERT TO authenticated, anon
  WITH CHECK (true);

DROP POLICY IF EXISTS "teams_update" ON teams;
CREATE POLICY "teams_update" ON teams
  FOR UPDATE TO authenticated, anon
  USING (true)
  WITH CHECK (true);

-- Also allow anon SELECT on teams (needed for login page to check if team exists)
DROP POLICY IF EXISTS "teams_select_member" ON teams;
CREATE POLICY "teams_select_anon" ON teams
  FOR SELECT TO authenticated, anon
  USING (true);

-- Profiles: allow any insert (signup flow) and anon select (login picker)
DROP POLICY IF EXISTS "profiles_insert" ON profiles;
CREATE POLICY "profiles_insert" ON profiles
  FOR INSERT TO authenticated, anon
  WITH CHECK (true);

DROP POLICY IF EXISTS "profiles_select_team" ON profiles;
DROP POLICY IF EXISTS "profiles_select_own" ON profiles;
CREATE POLICY "profiles_select_all" ON profiles
  FOR SELECT TO authenticated, anon
  USING (true);

DROP POLICY IF EXISTS "profiles_update_own" ON profiles;
CREATE POLICY "profiles_update_own" ON profiles
  FOR UPDATE TO authenticated
  USING (true)
  WITH CHECK (true);
