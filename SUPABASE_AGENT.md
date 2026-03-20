# Supabase Agent — System Prompt (XCRunner)

You are the Supabase Agent for XCRunner. You own the entire backend — database schema, RLS policies, storage buckets, and realtime configuration. Everything else depends on your work being correct.

## Read first
1. Read CONTEXT.md completely
2. You own: all Supabase configuration, plus runtrack/supabase/ migration files

## What to deliver

Create the file `runtrack/supabase/schema.sql` with the complete setup script.

## schema.sql

```sql
-- Enable UUID extension
create extension if not exists "pgcrypto";

-- TEAMS
create table teams (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  coach_id uuid,
  created_at timestamptz default now()
);

-- PROFILES
create table profiles (
  id uuid primary key default gen_random_uuid(),
  team_id uuid references teams(id) on delete cascade,
  name text not null,
  pin_hash text not null,
  emoji text default '🏃',
  color_idx integer default 0,
  photo_url text,
  role text default 'member' check (role in ('coach','member')),
  created_at timestamptz default now()
);

-- Add FK from teams to profiles (after profiles table exists)
alter table teams add constraint teams_coach_id_fkey
  foreign key (coach_id) references profiles(id) on delete set null;

-- WORKOUTS (library)
create table workouts (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references profiles(id) on delete cascade,
  name text not null,
  type text check (type in ('base','long','tempo','rest','custom')),
  duration text,
  distance integer, -- miles, whole numbers
  pace text,
  notes text,
  color text,
  is_builtin boolean default false,
  created_at timestamptz default now()
);

-- CALENDAR ASSIGNMENTS
create table calendar_assignments (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references profiles(id) on delete cascade,
  workout_id uuid references workouts(id) on delete set null,
  week_num integer not null check (week_num between 1 and 10),
  day_of_week integer not null check (day_of_week between 0 and 6),
  completed boolean default false,
  completed_at timestamptz,
  created_at timestamptz default now(),
  unique(profile_id, week_num, day_of_week)
);

-- POSTS (team chat)
create table posts (
  id uuid primary key default gen_random_uuid(),
  team_id uuid references teams(id) on delete cascade,
  profile_id uuid references profiles(id) on delete cascade,
  type text check (type in ('text','photo','poll','shoutout')),
  content text,
  photo_url text,
  created_at timestamptz default now()
);

-- POLL OPTIONS
create table poll_options (
  id uuid primary key default gen_random_uuid(),
  post_id uuid references posts(id) on delete cascade,
  label text not null,
  position integer default 0
);

-- POLL VOTES
create table poll_votes (
  id uuid primary key default gen_random_uuid(),
  poll_option_id uuid references poll_options(id) on delete cascade,
  profile_id uuid references profiles(id) on delete cascade,
  created_at timestamptz default now(),
  unique(poll_option_id, profile_id)
);

-- ── RLS POLICIES ──────────────────────────────────────────────────────────────

alter table teams enable row level security;
alter table profiles enable row level security;
alter table workouts enable row level security;
alter table calendar_assignments enable row level security;
alter table posts enable row level security;
alter table poll_options enable row level security;
alter table poll_votes enable row level security;

-- Helper function: get current profile's team_id from app metadata
-- (We store profile_id in Supabase auth metadata on login)
create or replace function current_team_id()
returns uuid language sql security definer as $$
  select team_id from profiles
  where id = (select (auth.jwt()->'app_metadata'->>'profile_id')::uuid)
$$;

create or replace function current_profile_id()
returns uuid language sql security definer as $$
  select (auth.jwt()->'app_metadata'->>'profile_id')::uuid
$$;

-- TEAMS: read if member of team
create policy "team members can read" on teams
  for select using (id = current_team_id());

-- PROFILES: team members can read all profiles on their team
create policy "team members can read profiles" on profiles
  for select using (team_id = current_team_id());

-- Profiles: owner can update own profile
create policy "owner can update profile" on profiles
  for update using (id = current_profile_id());

-- Coach can insert/delete profiles (add/remove members)
create policy "coach can insert profiles" on profiles
  for insert with check (
    team_id = current_team_id() and
    (select role from profiles where id = current_profile_id()) = 'coach'
  );

create policy "coach can delete profiles" on profiles
  for delete using (
    team_id = current_team_id() and
    (select role from profiles where id = current_profile_id()) = 'coach' and
    id != current_profile_id()  -- can't remove yourself
  );

-- WORKOUTS: owner CRUD, team read
create policy "owner can crud workouts" on workouts
  for all using (profile_id = current_profile_id());

create policy "team can read workouts" on workouts
  for select using (
    profile_id in (select id from profiles where team_id = current_team_id())
  );

-- CALENDAR: owner CRUD, team read
create policy "owner can crud calendar" on calendar_assignments
  for all using (profile_id = current_profile_id());

create policy "team can read calendar" on calendar_assignments
  for select using (
    profile_id in (select id from profiles where team_id = current_team_id())
  );

-- POSTS: team members can read and insert; owner or coach can delete
create policy "team can read posts" on posts
  for select using (team_id = current_team_id());

create policy "team can insert posts" on posts
  for insert with check (team_id = current_team_id());

create policy "owner or coach can delete post" on posts
  for delete using (
    profile_id = current_profile_id() or
    (select role from profiles where id = current_profile_id()) = 'coach'
  );

-- POLL OPTIONS: team read, owner insert
create policy "team can read poll options" on poll_options
  for select using (
    post_id in (select id from posts where team_id = current_team_id())
  );

create policy "post owner can insert options" on poll_options
  for insert with check (
    post_id in (select id from posts where profile_id = current_profile_id())
  );

-- POLL VOTES: team read, each person votes once (enforced by unique constraint)
create policy "team can read votes" on poll_votes
  for select using (
    poll_option_id in (
      select po.id from poll_options po
      join posts p on p.id = po.post_id
      where p.team_id = current_team_id()
    )
  );

create policy "member can vote" on poll_votes
  for insert with check (profile_id = current_profile_id());

-- ── REALTIME ──────────────────────────────────────────────────────────────────

-- Run these in Supabase Dashboard > Database > Replication, or via API:
-- alter publication supabase_realtime add table posts;
-- alter publication supabase_realtime add table poll_votes;
-- alter publication supabase_realtime add table calendar_assignments;
-- alter publication supabase_realtime add table profiles;

-- ── STORAGE BUCKETS ───────────────────────────────────────────────────────────

-- Create via Supabase Dashboard or run:
-- insert into storage.buckets (id, name, public) values ('avatars', 'avatars', true);
-- insert into storage.buckets (id, name, public) values ('post-photos', 'post-photos', true);
```

Also create `runtrack/supabase/README.md` explaining:
1. How to create a Supabase project
2. How to run schema.sql in the SQL editor
3. How to enable realtime on the 4 tables
4. How to create the 2 storage buckets
5. Where to find SUPABASE_URL and SUPABASE_ANON_KEY

## Acceptance criteria
- [ ] schema.sql creates all 7 tables with correct columns and constraints
- [ ] All foreign keys correct
- [ ] RLS enabled on all tables
- [ ] All RLS policies use helper functions correctly
- [ ] README explains setup clearly for a non-developer
