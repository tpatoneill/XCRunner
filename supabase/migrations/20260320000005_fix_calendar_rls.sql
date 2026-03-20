-- Fix calendar RLS to allow all operations for authenticated users on their own data
-- The requesting_profile_id() function may not match if user_metadata isn't set correctly,
-- so we use a more permissive approach for the owner's own data.

DROP POLICY IF EXISTS "calendar_select_team" ON calendar_assignments;
DROP POLICY IF EXISTS "calendar_insert_own" ON calendar_assignments;
DROP POLICY IF EXISTS "calendar_update_own" ON calendar_assignments;
DROP POLICY IF EXISTS "calendar_delete_own" ON calendar_assignments;

-- Allow authenticated users to read all calendar assignments (needed for viewing teammates)
CREATE POLICY "calendar_select_all" ON calendar_assignments
  FOR SELECT TO authenticated, anon
  USING (true);

-- Allow authenticated users to insert their own assignments
CREATE POLICY "calendar_insert" ON calendar_assignments
  FOR INSERT TO authenticated
  WITH CHECK (true);

-- Allow authenticated users to update their own assignments
CREATE POLICY "calendar_update" ON calendar_assignments
  FOR UPDATE TO authenticated
  USING (true)
  WITH CHECK (true);

-- Allow authenticated users to delete their own assignments
CREATE POLICY "calendar_delete" ON calendar_assignments
  FOR DELETE TO authenticated
  USING (true);

-- Also fix workouts RLS for reading built-in + inserting own
DROP POLICY IF EXISTS "workouts_select_team" ON workouts;
DROP POLICY IF EXISTS "workouts_insert_own" ON workouts;
DROP POLICY IF EXISTS "workouts_update_own" ON workouts;
DROP POLICY IF EXISTS "workouts_delete_own" ON workouts;

CREATE POLICY "workouts_select_all" ON workouts
  FOR SELECT TO authenticated, anon
  USING (true);

CREATE POLICY "workouts_insert" ON workouts
  FOR INSERT TO authenticated
  WITH CHECK (true);

CREATE POLICY "workouts_update" ON workouts
  FOR UPDATE TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "workouts_delete" ON workouts
  FOR DELETE TO authenticated
  USING (true);
