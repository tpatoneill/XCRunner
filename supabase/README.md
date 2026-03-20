# XCRunner — Supabase Setup Guide

## 1. Create a Supabase Project

1. Go to [https://supabase.com](https://supabase.com) and sign in (or create an account).
2. Click **New Project**.
3. Choose an organization, enter a project name (e.g. `xcrunner`), set a database password, and pick a region close to your users.
4. Click **Create new project** and wait for provisioning to finish (~2 minutes).

## 2. Run schema.sql in the SQL Editor

1. In your Supabase dashboard, go to **SQL Editor** (left sidebar).
2. Click **New query**.
3. Open `supabase/schema.sql` from this repo, copy the entire contents, and paste it into the editor.
4. Click **Run** (or press Cmd+Enter / Ctrl+Enter).
5. You should see "Success. No rows returned" — this means all tables, policies, functions, and buckets were created.

## 3. Enable Realtime on the 4 Tables

The `schema.sql` script already runs the `ALTER PUBLICATION` commands, but you can also verify/enable via the dashboard:

1. Go to **Database > Replication** in the left sidebar.
2. Under the `supabase_realtime` publication, confirm these four tables are listed:
   - `posts` (INSERT — new chat messages)
   - `poll_votes` (INSERT — live vote count updates)
   - `calendar_assignments` (UPDATE — completion events)
   - `profiles` (UPDATE — tier changes)
3. If any are missing, toggle them on.

## 4. Create the 2 Storage Buckets

The `schema.sql` script creates the buckets automatically. To verify:

1. Go to **Storage** in the left sidebar.
2. You should see two buckets:
   - **avatars** — profile photos (public read)
   - **post-photos** — team chat photos (public read)
3. If they are missing, click **New bucket**, enter the name, and check **Public bucket**.

## 5. Find Your SUPABASE_URL and SUPABASE_ANON_KEY

1. Go to **Settings > API** (left sidebar, near the bottom).
2. Under **Project URL**, copy the URL. This is your `SUPABASE_URL`.
   - It looks like: `https://abcdefghijkl.supabase.co`
3. Under **Project API keys**, copy the `anon` / `public` key. This is your `SUPABASE_ANON_KEY`.
   - It is a long JWT string starting with `eyJ...`.
4. Place both values in your app's environment config:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJI...your-anon-key
```

For React Native (Expo), use `EXPO_PUBLIC_` prefix instead of `VITE_`:

```env
EXPO_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJI...your-anon-key
```
