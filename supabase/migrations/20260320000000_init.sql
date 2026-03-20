-- =============================================================================
-- XCRunner — Complete Supabase Schema
-- =============================================================================

-- 0. Extensions
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ---------------------------------------------------------------------------
-- 1. Tables (created first so functions can reference them)
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS teams (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name       text NOT NULL,
  created_at timestamptz DEFAULT now(),
  coach_id   uuid
);

CREATE TABLE IF NOT EXISTS profiles (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id    uuid REFERENCES teams(id),
  name       text NOT NULL,
  pin_hash   text NOT NULL,
  emoji      text,
  color_idx  integer DEFAULT 0,
  photo_url  text,
  role       text DEFAULT 'member',
  created_at timestamptz DEFAULT now()
);

-- Deferred FK from teams.coach_id -> profiles.id
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_name = 'teams_coach_id_fkey'
  ) THEN
    ALTER TABLE teams
      ADD CONSTRAINT teams_coach_id_fkey
      FOREIGN KEY (coach_id) REFERENCES profiles(id);
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS workouts (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id  uuid REFERENCES profiles(id),
  name        text NOT NULL,
  type        text,
  duration    text,
  distance    integer,
  pace        text,
  notes       text,
  color       text,
  is_builtin  boolean DEFAULT false,
  created_at  timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS calendar_assignments (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id    uuid REFERENCES profiles(id),
  workout_id    uuid REFERENCES workouts(id) ON DELETE SET NULL,
  week_num      integer,
  day_of_week   integer,
  completed     boolean DEFAULT false,
  completed_at  timestamptz,
  created_at    timestamptz DEFAULT now(),
  UNIQUE(profile_id, week_num, day_of_week)
);

CREATE TABLE IF NOT EXISTS posts (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id     uuid REFERENCES teams(id),
  profile_id  uuid REFERENCES profiles(id),
  type        text,
  content     text,
  photo_url   text,
  created_at  timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS poll_options (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id     uuid REFERENCES posts(id) ON DELETE CASCADE,
  label       text NOT NULL,
  vote_count  integer DEFAULT 0
);

CREATE TABLE IF NOT EXISTS poll_votes (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  poll_option_id  uuid REFERENCES poll_options(id) ON DELETE CASCADE,
  profile_id      uuid REFERENCES profiles(id),
  created_at      timestamptz DEFAULT now(),
  UNIQUE(poll_option_id, profile_id)
);

-- ---------------------------------------------------------------------------
-- 2. Helper functions (tables exist now)
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION requesting_profile_id()
RETURNS uuid
LANGUAGE sql STABLE
AS $$
  SELECT (current_setting('request.jwt.claims', true)::json ->> 'profile_id')::uuid;
$$;

CREATE OR REPLACE FUNCTION team_id_for_profile(p_id uuid)
RETURNS uuid
LANGUAGE sql STABLE
AS $$
  SELECT team_id FROM profiles WHERE id = p_id;
$$;

CREATE OR REPLACE FUNCTION role_for_profile(p_id uuid)
RETURNS text
LANGUAGE sql STABLE
AS $$
  SELECT role FROM profiles WHERE id = p_id;
$$;

CREATE OR REPLACE FUNCTION is_team_member(t_id uuid)
RETURNS boolean
LANGUAGE sql STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = requesting_profile_id()
      AND team_id = t_id
  );
$$;

-- ---------------------------------------------------------------------------
-- 3. Row-Level Security
-- ---------------------------------------------------------------------------

ALTER TABLE teams                ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles             ENABLE ROW LEVEL SECURITY;
ALTER TABLE workouts             ENABLE ROW LEVEL SECURITY;
ALTER TABLE calendar_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts                ENABLE ROW LEVEL SECURITY;
ALTER TABLE poll_options         ENABLE ROW LEVEL SECURITY;
ALTER TABLE poll_votes           ENABLE ROW LEVEL SECURITY;

-- profiles
CREATE POLICY "profiles_select_team"
  ON profiles FOR SELECT
  USING (is_team_member(team_id));

CREATE POLICY "profiles_update_own"
  ON profiles FOR UPDATE
  USING (id = requesting_profile_id())
  WITH CHECK (id = requesting_profile_id());

CREATE POLICY "profiles_insert"
  ON profiles FOR INSERT
  WITH CHECK (true);

-- teams
CREATE POLICY "teams_select_member"
  ON teams FOR SELECT
  USING (is_team_member(id));

CREATE POLICY "teams_insert"
  ON teams FOR INSERT
  WITH CHECK (true);

CREATE POLICY "teams_update"
  ON teams FOR UPDATE
  USING (is_team_member(id));

-- workouts
CREATE POLICY "workouts_select_team"
  ON workouts FOR SELECT
  USING (is_team_member(team_id_for_profile(profile_id)));

CREATE POLICY "workouts_insert_own"
  ON workouts FOR INSERT
  WITH CHECK (profile_id = requesting_profile_id());

CREATE POLICY "workouts_update_own"
  ON workouts FOR UPDATE
  USING (profile_id = requesting_profile_id())
  WITH CHECK (profile_id = requesting_profile_id());

CREATE POLICY "workouts_delete_own"
  ON workouts FOR DELETE
  USING (profile_id = requesting_profile_id());

-- calendar_assignments
CREATE POLICY "calendar_select_team"
  ON calendar_assignments FOR SELECT
  USING (is_team_member(team_id_for_profile(profile_id)));

CREATE POLICY "calendar_insert_own"
  ON calendar_assignments FOR INSERT
  WITH CHECK (profile_id = requesting_profile_id());

CREATE POLICY "calendar_update_own"
  ON calendar_assignments FOR UPDATE
  USING (profile_id = requesting_profile_id())
  WITH CHECK (profile_id = requesting_profile_id());

CREATE POLICY "calendar_delete_own"
  ON calendar_assignments FOR DELETE
  USING (profile_id = requesting_profile_id());

-- posts
CREATE POLICY "posts_select_team"
  ON posts FOR SELECT
  USING (is_team_member(team_id));

CREATE POLICY "posts_insert_team"
  ON posts FOR INSERT
  WITH CHECK (
    profile_id = requesting_profile_id()
    AND is_team_member(team_id)
  );

CREATE POLICY "posts_delete_owner_or_coach"
  ON posts FOR DELETE
  USING (
    profile_id = requesting_profile_id()
    OR role_for_profile(requesting_profile_id()) = 'coach'
  );

-- poll_options
CREATE POLICY "poll_options_select_team"
  ON poll_options FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM posts
      WHERE posts.id = poll_options.post_id
        AND is_team_member(posts.team_id)
    )
  );

CREATE POLICY "poll_options_insert"
  ON poll_options FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM posts
      WHERE posts.id = poll_options.post_id
        AND posts.profile_id = requesting_profile_id()
    )
  );

-- poll_votes
CREATE POLICY "poll_votes_select_team"
  ON poll_votes FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM poll_options
      JOIN posts ON posts.id = poll_options.post_id
      WHERE poll_options.id = poll_votes.poll_option_id
        AND is_team_member(posts.team_id)
    )
  );

CREATE POLICY "poll_votes_insert_own"
  ON poll_votes FOR INSERT
  WITH CHECK (profile_id = requesting_profile_id());

-- ---------------------------------------------------------------------------
-- 4. Realtime
-- ---------------------------------------------------------------------------
ALTER PUBLICATION supabase_realtime ADD TABLE posts;
ALTER PUBLICATION supabase_realtime ADD TABLE poll_votes;
ALTER PUBLICATION supabase_realtime ADD TABLE calendar_assignments;
ALTER PUBLICATION supabase_realtime ADD TABLE profiles;

-- ---------------------------------------------------------------------------
-- 5. Storage buckets
-- ---------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public)
VALUES ('avatars', 'avatars', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public)
VALUES ('post-photos', 'post-photos', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "avatars_public_read"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'avatars');

CREATE POLICY "avatars_auth_upload"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'avatars');

CREATE POLICY "post_photos_public_read"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'post-photos');

CREATE POLICY "post_photos_auth_upload"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'post-photos');
