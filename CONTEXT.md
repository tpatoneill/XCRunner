# XCRunner — Shared Agent Context

> Every agent must read this file completely before writing a single line of code.
> Never deviate from data models, API contracts, or folder structure defined here.

---

## App overview

**Name:** XCRunner
**Purpose:** A cross-platform team running tracker where athletes log workouts, track tier progression by weekly mileage, manage a shared team calendar, and communicate via a team chat with polls and shoutouts.
**Web:** React + Vite + Zustand + React Router (runs in browser)
**Mobile:** React Native (Expo) + Zustand + React Navigation (iOS + Android)
**Backend/DB:** Supabase (Postgres + Realtime + Storage + Auth)
**Sync:** Real-time across all devices via Supabase Realtime subscriptions
**Auth:** PIN-based (4-digit) — users pick their profile then enter PIN; Supabase Auth handles sessions

---

## Tier system (mileage-based, auto-calculated)

Tier is calculated from average weekly miles across the last 4 logged weeks.

| Tier     | Min mi/wk | Badge  | Color   |
|----------|-----------|--------|---------|
| Novice   | 0         | 🥉     | Bronze  |
| JV I     | 25        | 🥈     | Silver  |
| JV II    | 30        | 🥇     | Gold    |
| JV III   | 35        | 🪙     | Platinum|
| Varsity  | 40        | 💎     | Diamond |

---

## Roles

- **Coach** — first user to create the team. Can add/remove members, transfer coach title.
- **Member** — can edit their own calendar only. Can view all teammates' calendars (read-only). Can post in team chat.

Only one coach per team at a time. Coach title can be transferred.

---

## Data models (Supabase tables)

### teams
```
id            uuid PK default gen_random_uuid()
name          text NOT NULL
created_at    timestamptz default now()
coach_id      uuid REFERENCES profiles(id)
```

### profiles
```
id            uuid PK default gen_random_uuid()
team_id       uuid REFERENCES teams(id)
name          text NOT NULL
pin_hash      text NOT NULL  -- bcrypt hash of 4-digit PIN
emoji         text           -- random emoji avatar
color_idx     integer default 0
photo_url     text           -- Supabase Storage URL
role          text default 'member'  -- 'coach' | 'member'
created_at    timestamptz default now()
```

### workouts (library — per profile)
```
id            uuid PK default gen_random_uuid()
profile_id    uuid REFERENCES profiles(id)
name          text NOT NULL
type          text  -- 'base'|'long'|'tempo'|'rest'|'custom'
duration      text
distance      integer  -- miles, whole numbers only
pace          text
notes         text
color         text  -- hex
is_builtin    boolean default false
created_at    timestamptz default now()
```

### calendar_assignments
```
id            uuid PK default gen_random_uuid()
profile_id    uuid REFERENCES profiles(id)
workout_id    uuid REFERENCES workouts(id) ON DELETE SET NULL
week_num      integer  -- 1-10
day_of_week   integer  -- 0=Mon, 6=Sun
completed     boolean default false
completed_at  timestamptz
created_at    timestamptz default now()
UNIQUE(profile_id, week_num, day_of_week)
```

### posts (team chat)
```
id            uuid PK default gen_random_uuid()
team_id       uuid REFERENCES teams(id)
profile_id    uuid REFERENCES profiles(id)
type          text  -- 'text'|'photo'|'poll'|'shoutout'
content       text
photo_url     text
created_at    timestamptz default now()
```

### poll_options
```
id            uuid PK default gen_random_uuid()
post_id       uuid REFERENCES posts(id) ON DELETE CASCADE
label         text NOT NULL
vote_count    integer default 0
```

### poll_votes
```
id            uuid PK default gen_random_uuid()
poll_option_id uuid REFERENCES poll_options(id) ON DELETE CASCADE
profile_id    uuid REFERENCES profiles(id)
created_at    timestamptz default now()
UNIQUE(poll_option_id, profile_id)  -- one vote per person per option
```

---

## Supabase setup

### Row Level Security policies

**profiles:** Anyone on the team can read all profiles. Only the profile owner can update their own row.
**workouts:** Profile owner can CRUD their own. Team members can read all.
**calendar_assignments:** Profile owner can CRUD their own. Team members can read all.
**posts:** Any team member can insert. All team members can read. Only post owner or coach can delete.
**poll_votes:** Any team member can insert their own vote. All can read counts.

### Realtime subscriptions (enable on):
- posts (INSERT) — new chat messages
- poll_votes (INSERT) — live vote count updates
- calendar_assignments (UPDATE) — completion shoutouts
- profiles (UPDATE) — tier changes

### Storage buckets:
- `avatars` — profile photos (public read)
- `post-photos` — team chat photos (public read)

---

## API layer (shared between web + mobile)

All data access goes through a shared `src/api/` module that wraps Supabase calls.
Both web and mobile import from this shared layer.

```
src/api/
  auth.js          -- login, logout, session
  teams.js         -- create team, get team, members
  profiles.js      -- get profile, update, upload photo
  workouts.js      -- CRUD workout library
  calendar.js      -- assignments, complete, swap, generate, reset
  chat.js          -- posts, polls, votes
  realtime.js      -- subscription setup helpers
```

---

## Workout generator algorithm

Given a tier, generate a 7-day week where total miles ≈ tier max:

```
Target miles per tier:
  novice:  20 mi  (structure: 3 base + 1 long + 2 tempo + 1 rest)
  jv1:     28 mi
  jv2:     32 mi
  jv3:     37 mi
  varsity: 50 mi

Structure (fixed):
  Mon: base run
  Tue: tempo run
  Wed: base run
  Thu: tempo run
  Fri: base run
  Sat: long run
  Sun: rest

Base distances: distribute remaining miles evenly across Mon/Wed/Fri ±1 mi random variation
Long run: tier-specific fixed distance
Tempo run: tier-specific fixed distance
```

---

## Folder structure

```
runtrack/
├── CONTEXT.md
├── PM_PROMPT.md
├── agents/
│   ├── SUPABASE_AGENT.md
│   ├── SHARED_API_AGENT.md
│   ├── WEB_SHELL_AGENT.md
│   ├── WEB_AUTH_AGENT.md
│   ├── WEB_CALENDAR_AGENT.md
│   ├── WEB_TEAM_AGENT.md
│   ├── WEB_CHAT_AGENT.md
│   ├── MOBILE_SHELL_AGENT.md
│   ├── MOBILE_AUTH_AGENT.md
│   ├── MOBILE_CALENDAR_AGENT.md
│   ├── MOBILE_TEAM_AGENT.md
│   └── MOBILE_CHAT_AGENT.md
├── web/                        -- React + Vite
│   ├── src/
│   │   ├── main.jsx
│   │   ├── App.jsx
│   │   ├── api/                -- imports from shared
│   │   ├── store/
│   │   │   ├── useAuthStore.js
│   │   │   ├── useCalendarStore.js
│   │   │   ├── useTeamStore.js
│   │   │   └── useChatStore.js
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── CalendarPage.jsx
│   │   │   ├── LibraryPage.jsx
│   │   │   ├── TeamPage.jsx
│   │   │   └── ChatPage.jsx
│   │   └── components/
│   │       ├── layout/
│   │       ├── calendar/
│   │       ├── library/
│   │       ├── team/
│   │       └── chat/
│   └── package.json
├── mobile/                     -- React Native (Expo)
│   ├── src/
│   │   ├── api/                -- imports from shared
│   │   ├── store/              -- same stores as web
│   │   ├── screens/
│   │   │   ├── LoginScreen.jsx
│   │   │   ├── CalendarScreen.jsx
│   │   │   ├── LibraryScreen.jsx
│   │   │   ├── TeamScreen.jsx
│   │   │   └── ChatScreen.jsx
│   │   └── components/
│   ├── App.jsx
│   └── package.json
└── shared/                     -- shared between web + mobile
    ├── api/
    │   ├── supabase.js         -- Supabase client
    │   ├── auth.js
    │   ├── teams.js
    │   ├── profiles.js
    │   ├── workouts.js
    │   ├── calendar.js
    │   ├── chat.js
    │   └── realtime.js
    ├── store/
    │   ├── useAuthStore.js
    │   ├── useCalendarStore.js
    │   ├── useTeamStore.js
    │   └── useChatStore.js
    ├── utils/
    │   ├── tiers.js            -- tier calculation
    │   ├── generator.js        -- workout generator
    │   └── pins.js             -- PIN hashing
    └── constants.js
```

---

## Agent ownership

| Agent            | Owns                                              |
|------------------|---------------------------------------------------|
| Supabase         | DB schema, RLS policies, storage buckets, realtime|
| Shared API       | shared/api/, shared/store/, shared/utils/         |
| Web Shell        | web/ scaffold, routing, layout, theme             |
| Web Auth         | LoginPage, useAuthStore (web), PIN flow           |
| Web Calendar     | CalendarPage, calendar components, drag/drop/swap |
| Web Team         | TeamPage, roster, coach controls                  |
| Web Chat         | ChatPage, posts, polls, shoutouts                 |
| Mobile Shell     | mobile/ scaffold, navigation, theme               |
| Mobile Auth      | LoginScreen, session persistence                  |
| Mobile Calendar  | CalendarScreen, touch drag/drop/swap              |
| Mobile Team      | TeamScreen, roster                                |
| Mobile Chat      | ChatScreen, posts, polls, shoutouts               |

---

## Key conventions

- All IDs: Supabase `gen_random_uuid()`
- All dates: ISO 8601 via Supabase `timestamptz`
- Miles: always integers (Math.round before storing)
- PIN storage: bcrypt hash only — never store raw PIN
- Drag source type encoded in dataTransfer: `{ type: 'library'|'cal', ... }`
- Swap preserves completion state
- Reset week: removes all non-completed assignments for that week
- Shoutout auto-posted when `calendar_assignments.completed` flips to true
- Only coach can: add members, remove members, transfer coach role
- Viewing another profile's calendar: all edit controls disabled
- Realtime: subscribe on mount, unsubscribe on unmount

---

## Environment variables

```
# shared/.env (used by both web and mobile via Expo Constants)
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your_anon_key
```
