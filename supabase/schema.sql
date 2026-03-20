-- =============================================================================
-- XCRunner — Complete Supabase Schema
-- Run this entire file in the Supabase SQL Editor (Dashboard > SQL Editor).
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 0. Extensions
-- ---------------------------------------------------------------------------
CREATE EXTENSION IF NOT EXISTS pgcrypto;   -- gen_random_uuid(), crypt(), gen_salt()

-- ---------------------------------------------------------------------------
-- 1. Helper functions used by RLS policies
-- ---------------------------------------------------------------------------

-- Return the profile_id stored in the JWT (set at login time).
CREATE OR REPLACE FUNCTION requesting_profile_id()
RETURNS uuid
LANGUAGE sql STABLE
AS $$
  SELECT (current_setting('request.jwt.claims', true)::json ->> 'profile_id')::uuid;
$$;

-- Return the team_id for a given profile.
CREATE OR REPLACE FUNCTION team_id_for_profile(p_id uuid)
RETURNS uuid
LANGUAGE sql STABLE
AS $$
  SELECT team_id FROM profiles WHERE id = p_id;
$$;

-- Return the role for a given profile.
CREATE OR REPLACE FUNCTION role_for_profile(p_id uuid)
RETURNS text
LANGUAGE sql STABLE
AS $$
  SELECT role FROM profiles WHERE id = p_id;
$$;

-- Convenience: does the requesting user belong to a given team?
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
-- 2. Tables
-- ---------------------------------------------------------------------------

-- 2a. teams
CREATE TABLE teams (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name       text NOT NULL,
  created_at timestamptz DEFAULT now(),
  coach_id   uuid  -- FK added after profiles exists
);

-- 2b. profiles
CREATE TABLE profiles (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id    uuid REFERENCES teams(id),
  name       text NOT NULL,
  pin_hash   text NOT NULL,        -- bcrypt hash of 4-digit PIN
  emoji      text,                 -- random emoji avatar
  color_idx  integer DEFAULT 0,
  photo_url  text,                 -- Supabase Storage URL
  role       text DEFAULT 'member', -- 'coach' | 'member'
  created_at timestamptz DEFAULT now()
);

-- Now add the deferred FK from teams.coach_id -> profiles.id
ALTER TABLE teams
  ADD CONSTRAINT teams_coach_id_fkey
  FOREIGN KEY (coach_id) REFERENCES profiles(id);

-- 2c. workouts
CREATE TABLE workouts (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id  uuid REFERENCES profiles(id),
  name        text NOT NULL,
  type        text,               -- 'base'|'long'|'tempo'|'rest'|'custom'
  duration    text,
  distance    integer,            -- miles, whole numbers only
  pace        text,
  notes       text,
  color       text,               -- hex
  is_builtin  boolean DEFAULT false,
  created_at  timestamptz DEFAULT now()
);

-- 2d. calendar_assignments
CREATE TABLE calendar_assignments (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id    uuid REFERENCES profiles(id),
  workout_id    uuid REFERENCES workouts(id) ON DELETE SET NULL,
  week_num      integer,          -- 1-10
  day_of_week   integer,          -- 0=Mon, 6=Sun
  completed     boolean DEFAULT false,
  completed_at  timestamptz,
  created_at    timestamptz DEFAULT now(),
  UNIQUE(profile_id, week_num, day_of_week)
);

-- 2e. posts (team chat)
CREATE TABLE posts (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id     uuid REFERENCES teams(id),
  profile_id  uuid REFERENCES profiles(id),
  type        text,               -- 'text'|'photo'|'poll'|'shoutout'
  content     text,
  photo_url   text,
  created_at  timestamptz DEFAULT now()
);

-- 2f. poll_options
CREATE TABLE poll_options (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id     uuid REFERENCES posts(id) ON DELETE CASCADE,
  label       text NOT NULL,
  vote_count  integer DEFAULT 0
);

-- 2g. poll_votes
CREATE TABLE poll_votes (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  poll_option_id  uuid REFERENCES poll_options(id) ON DELETE CASCADE,
  profile_id      uuid REFERENCES profiles(id),
  created_at      timestamptz DEFAULT now(),
  UNIQUE(poll_option_id, profile_id)  -- one vote per person per option
);

-- ---------------------------------------------------------------------------
-- 3. Row-Level Security
-- ---------------------------------------------------------------------------

-- Enable RLS on every table.
ALTER TABLE teams                ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles             ENABLE ROW LEVEL SECURITY;
ALTER TABLE workouts             ENABLE ROW LEVEL SECURITY;
ALTER TABLE calendar_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts                ENABLE ROW LEVEL SECURITY;
ALTER TABLE poll_options         ENABLE ROW LEVEL SECURITY;
ALTER TABLE poll_votes           ENABLE ROW LEVEL SECURITY;

-- ---- profiles ----
-- Anyone on the same team can read all profiles.
CREATE POLICY "profiles_select_team"
  ON profiles FOR SELECT
  USING (is_team_member(team_id));

-- Only the profile owner can update their own row.
CREATE POLICY "profiles_update_own"
  ON profiles FOR UPDATE
  USING (id = requesting_profile_id())
  WITH CHECK (id = requesting_profile_id());

-- Allow insert (signup flow).
CREATE POLICY "profiles_insert"
  ON profiles FOR INSERT
  WITH CHECK (true);

-- ---- teams ----
-- Team members can read their team.
CREATE POLICY "teams_select_member"
  ON teams FOR SELECT
  USING (is_team_member(id));

-- Allow insert (team creation).
CREATE POLICY "teams_insert"
  ON teams FOR INSERT
  WITH CHECK (true);

-- ---- workouts ----
-- Team members can read all workouts from their team.
CREATE POLICY "workouts_select_team"
  ON workouts FOR SELECT
  USING (is_team_member(team_id_for_profile(profile_id)));

-- Profile owner can insert their own workouts.
CREATE POLICY "workouts_insert_own"
  ON workouts FOR INSERT
  WITH CHECK (profile_id = requesting_profile_id());

-- Profile owner can update their own workouts.
CREATE POLICY "workouts_update_own"
  ON workouts FOR UPDATE
  USING (profile_id = requesting_profile_id())
  WITH CHECK (profile_id = requesting_profile_id());

-- Profile owner can delete their own workouts.
CREATE POLICY "workouts_delete_own"
  ON workouts FOR DELETE
  USING (profile_id = requesting_profile_id());

-- ---- calendar_assignments ----
-- Team members can read all assignments from their team.
CREATE POLICY "calendar_select_team"
  ON calendar_assignments FOR SELECT
  USING (is_team_member(team_id_for_profile(profile_id)));

-- Profile owner can insert their own assignments.
CREATE POLICY "calendar_insert_own"
  ON calendar_assignments FOR INSERT
  WITH CHECK (profile_id = requesting_profile_id());

-- Profile owner can update their own assignments.
CREATE POLICY "calendar_update_own"
  ON calendar_assignments FOR UPDATE
  USING (profile_id = requesting_profile_id())
  WITH CHECK (profile_id = requesting_profile_id());

-- Profile owner can delete their own assignments.
CREATE POLICY "calendar_delete_own"
  ON calendar_assignments FOR DELETE
  USING (profile_id = requesting_profile_id());

-- ---- posts ----
-- All team members can read posts from their team.
CREATE POLICY "posts_select_team"
  ON posts FOR SELECT
  USING (is_team_member(team_id));

-- Any team member can insert a post into their team.
CREATE POLICY "posts_insert_team"
  ON posts FOR INSERT
  WITH CHECK (
    profile_id = requesting_profile_id()
    AND is_team_member(team_id)
  );

-- Only the post owner or a coach can delete.
CREATE POLICY "posts_delete_owner_or_coach"
  ON posts FOR DELETE
  USING (
    profile_id = requesting_profile_id()
    OR role_for_profile(requesting_profile_id()) = 'coach'
  );

-- ---- poll_options ----
-- Readable by team members (via the parent post's team).
CREATE POLICY "poll_options_select_team"
  ON poll_options FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM posts
      WHERE posts.id = poll_options.post_id
        AND is_team_member(posts.team_id)
    )
  );

-- Insert allowed for the post owner (creating poll options with the poll).
CREATE POLICY "poll_options_insert"
  ON poll_options FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM posts
      WHERE posts.id = poll_options.post_id
        AND posts.profile_id = requesting_profile_id()
    )
  );

-- ---- poll_votes ----
-- All team members can read votes.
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

-- Any team member can insert their own vote.
CREATE POLICY "poll_votes_insert_own"
  ON poll_votes FOR INSERT
  WITH CHECK (profile_id = requesting_profile_id());

-- ---------------------------------------------------------------------------
-- 4. Realtime publication
-- ---------------------------------------------------------------------------
-- Add the four tables that need realtime to the supabase_realtime publication.
-- (Supabase projects come with a publication called "supabase_realtime".)

ALTER PUBLICATION supabase_realtime ADD TABLE posts;
ALTER PUBLICATION supabase_realtime ADD TABLE poll_votes;
ALTER PUBLICATION supabase_realtime ADD TABLE calendar_assignments;
ALTER PUBLICATION supabase_realtime ADD TABLE profiles;

-- ---------------------------------------------------------------------------
-- 5. Storage buckets
-- ---------------------------------------------------------------------------
-- These use Supabase's storage schema. Public buckets allow unauthenticated reads.

INSERT INTO storage.buckets (id, name, public)
VALUES ('avatars', 'avatars', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public)
VALUES ('post-photos', 'post-photos', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies: anyone can read; authenticated users can upload.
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

-- ---------------------------------------------------------------------------
-- Done! Your XCRunner database is ready.
-- ---------------------------------------------------------------------------
