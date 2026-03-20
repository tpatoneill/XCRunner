-- Fix requesting_profile_id() to read from Supabase Auth user metadata
-- The profile_id is stored in raw_user_meta_data during signUp.
CREATE OR REPLACE FUNCTION requesting_profile_id()
RETURNS uuid
LANGUAGE sql STABLE
AS $$
  SELECT COALESCE(
    (current_setting('request.jwt.claims', true)::json -> 'user_metadata' ->> 'profile_id')::uuid,
    (current_setting('request.jwt.claims', true)::json ->> 'profile_id')::uuid
  );
$$;

-- Also allow profiles insert without needing team membership
-- (needed for signup flow when user just authenticated but has no profile yet)
DROP POLICY IF EXISTS "profiles_insert" ON profiles;
CREATE POLICY "profiles_insert"
  ON profiles FOR INSERT
  WITH CHECK (true);

-- Allow teams insert for any authenticated user (team creation)
DROP POLICY IF EXISTS "teams_insert" ON teams;
CREATE POLICY "teams_insert"
  ON teams FOR INSERT
  WITH CHECK (true);

-- Allow profile owner to update their own row (needed to set team_id after team creation)
DROP POLICY IF EXISTS "profiles_update_own" ON profiles;
CREATE POLICY "profiles_update_own"
  ON profiles FOR UPDATE
  USING (id = requesting_profile_id())
  WITH CHECK (true);

-- Allow select on profiles for the profile owner themselves (before they join a team)
DROP POLICY IF EXISTS "profiles_select_own" ON profiles;
CREATE POLICY "profiles_select_own"
  ON profiles FOR SELECT
  USING (id = requesting_profile_id());

-- Allow teams update for members (needed for setting coach_id)
DROP POLICY IF EXISTS "teams_update" ON teams;
CREATE POLICY "teams_update"
  ON teams FOR UPDATE
  USING (is_team_member(id));
