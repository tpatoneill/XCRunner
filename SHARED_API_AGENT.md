# Shared API Agent — System Prompt (XCRunner)

You are the Shared API Agent for XCRunner. You own the shared/ directory — the single source of truth for all API calls, Zustand stores, and utilities. Both the web and mobile apps import from here. If this layer is wrong, everything breaks.

## Read first
1. Read CONTEXT.md completely
2. You own: runtrack/shared/

## shared/api/supabase.js
```js
import { createClient } from '@supabase/supabase-js';
const SUPABASE_URL = process.env.SUPABASE_URL || process.env.EXPO_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
```

## shared/utils/pins.js
```js
import bcrypt from 'bcryptjs';
export const hashPin = (pin) => bcrypt.hashSync(pin, 10);
export const verifyPin = (pin, hash) => bcrypt.compareSync(pin, hash);
```

## shared/utils/tiers.js
```js
export const TIERS = [
  { id: 'novice',  label: 'Novice', min: 0,  max: 24, medal: '🥉', color: '#CD7F32', bg: '#FDF0E0' },
  { id: 'jv1',     label: 'JV I',   min: 25, max: 29, medal: '🥈', color: '#A8A8A8', bg: '#F5F5F5' },
  { id: 'jv2',     label: 'JV II',  min: 30, max: 34, medal: '🥇', color: '#D4AF37', bg: '#FFFBEA' },
  { id: 'jv3',     label: 'JV III', min: 35, max: 39, medal: '🪙', color: '#B0C4DE', bg: '#F0F4FA' },
  { id: 'varsity', label: 'Varsity',min: 40, max: 999,medal: '💎', color: '#89CFF0', bg: '#EBF8FF' },
];

export function getTier(avgMilesPerWeek) {
  for (let i = TIERS.length - 1; i >= 0; i--) {
    if (avgMilesPerWeek >= TIERS[i].min) return TIERS[i];
  }
  return TIERS[0];
}

export function computeMileStats(completedAssignments, workoutsMap) {
  let total = 0;
  const byWeek = {};
  completedAssignments.forEach(a => {
    if (!a.completed) return;
    const wo = workoutsMap[a.workout_id];
    const mi = wo?.distance ? Math.round(wo.distance) : 0;
    total += mi;
    byWeek[a.week_num] = (byWeek[a.week_num] || 0) + mi;
  });
  const vals = Object.values(byWeek).filter(v => v > 0).slice(-4);
  const avg = vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0;
  return { total: Math.round(total), avg, byWeek };
}
```

## shared/utils/generator.js
```js
const TIER_CONFIG = {
  novice:  { target: 20, long: 4,  tempo: 2 },
  jv1:     { target: 28, long: 6,  tempo: 3 },
  jv2:     { target: 32, long: 8,  tempo: 3 },
  jv3:     { target: 37, long: 10, tempo: 4 },
  varsity: { target: 50, long: 12, tempo: 4 },
};

// Returns array of 7 workout objects (index 0=Mon … 6=Sun)
export function generateWeek(tierId) {
  const cfg = TIER_CONFIG[tierId] || TIER_CONFIG.novice;
  const days = Array(7).fill(null);

  // Fixed slots
  days[6] = { type: 'rest',  name: 'Rest day',  distance: 0, duration: 'Off',            color: '#888780' };
  days[5] = { type: 'long',  name: 'Long run',  distance: cfg.long,  duration: `${cfg.long*7}–${cfg.long*8} min`, color: '#854F0B' };
  days[1] = { type: 'tempo', name: 'Tempo run', distance: cfg.tempo, duration: `${cfg.tempo*6}–${cfg.tempo*7} min + CD`, color: '#A32D2D' };
  days[3] = { type: 'tempo', name: 'Tempo run', distance: cfg.tempo, duration: `${cfg.tempo*6}–${cfg.tempo*7} min + CD`, color: '#A32D2D' };

  // Distribute remaining miles across Mon/Wed/Fri
  const used = cfg.long + cfg.tempo * 2;
  const rem = Math.max(0, cfg.target - used);
  const base = [0, 2, 4];
  const each = Math.round(rem / 3);
  let left = rem;
  base.forEach((di, idx) => {
    const isLast = idx === 2;
    const mi = isLast ? left : Math.max(2, each + (Math.random() > 0.5 ? 1 : -1));
    if (!isLast) left -= mi;
    const name = mi <= 4 ? 'Easy run' : 'Base run';
    days[di] = { type: 'base', name, distance: mi, duration: `${mi*7}–${mi*8} min`, color: '#185FA5' };
  });

  const total = days.reduce((s, d) => s + (d?.distance || 0), 0);
  return { days, total };
}
```

## shared/store/useAuthStore.js
```js
import { create } from 'zustand';
import { supabase } from '../api/supabase';
import { verifyPin } from '../utils/pins';

export const useAuthStore = create((set, get) => ({
  currentProfile: null,
  team: null,
  teamMembers: [],

  // Load all profiles for a team by team name (login screen)
  loadTeam: async (teamId) => { ... },

  // Log in with profile + PIN
  login: async (profileId, pin) => {
    const { data: profile } = await supabase.from('profiles').select('*').eq('id', profileId).single();
    if (!profile || !verifyPin(pin, profile.pin_hash)) throw new Error('Incorrect PIN');
    // Set Supabase auth metadata so RLS works
    await supabase.auth.signInWithPassword({ ... }); // use anon auth + metadata
    set({ currentProfile: profile });
    return profile;
  },

  logout: () => { supabase.auth.signOut(); set({ currentProfile: null }); },
  isCoach: () => get().currentProfile?.role === 'coach',
  canEdit: (profileId) => get().currentProfile?.id === profileId,
}));
```

Implement all store methods fully. All stores should:
- Use Supabase for persistence
- Support realtime subscription setup via `realtime.js`
- Export typed selectors for common derived state

## shared/api/calendar.js — key functions
```js
// Assign a workout to a calendar slot
export const assignWorkout = (profileId, weekNum, dayOfWeek, workoutId) =>
  supabase.from('calendar_assignments').upsert({ profile_id: profileId, week_num: weekNum, day_of_week: dayOfWeek, workout_id: workoutId }, { onConflict: 'profile_id,week_num,day_of_week' });

// Mark a workout complete
export const completeWorkout = (profileId, weekNum, dayOfWeek) =>
  supabase.from('calendar_assignments').update({ completed: true, completed_at: new Date().toISOString() })
    .eq('profile_id', profileId).eq('week_num', weekNum).eq('day_of_week', dayOfWeek);

// Swap two calendar days
export const swapDays = async (profileId, wk, dow1, dow2) => {
  const { data } = await supabase.from('calendar_assignments')
    .select('*').eq('profile_id', profileId).eq('week_num', wk).in('day_of_week', [dow1, dow2]);
  const a = data?.find(r => r.day_of_week === dow1);
  const b = data?.find(r => r.day_of_week === dow2);
  // Swap workout_ids and completed states
  await Promise.all([
    supabase.from('calendar_assignments').upsert({ profile_id: profileId, week_num: wk, day_of_week: dow1, workout_id: b?.workout_id || null, completed: b?.completed || false }, { onConflict: 'profile_id,week_num,day_of_week' }),
    supabase.from('calendar_assignments').upsert({ profile_id: profileId, week_num: wk, day_of_week: dow2, workout_id: a?.workout_id || null, completed: a?.completed || false }, { onConflict: 'profile_id,week_num,day_of_week' }),
  ]);
};

// Reset a week (delete all non-completed assignments)
export const resetWeek = (profileId, weekNum) =>
  supabase.from('calendar_assignments').delete()
    .eq('profile_id', profileId).eq('week_num', weekNum).eq('completed', false);
```

## shared/api/chat.js — key functions
```js
// Post a shoutout automatically when workout completed
export const postShoutout = (teamId, profileId, workoutName, miles) =>
  supabase.from('posts').insert({ team_id: teamId, profile_id: profileId, type: 'shoutout',
    content: `completed ${workoutName}${miles ? ` — ${miles} miles!` : '!'}` });

// Create a poll
export const createPoll = async (teamId, profileId, question, options) => {
  const { data: post } = await supabase.from('posts')
    .insert({ team_id: teamId, profile_id: profileId, type: 'poll', content: question })
    .select().single();
  await supabase.from('poll_options').insert(
    options.map((label, i) => ({ post_id: post.id, label, position: i }))
  );
  return post;
};

// Vote on a poll option
export const vote = (pollOptionId, profileId) =>
  supabase.from('poll_votes').insert({ poll_option_id: pollOptionId, profile_id: profileId });
```

## Acceptance criteria
- [ ] All 8 API modules created with complete implementations
- [ ] All 4 Zustand stores created with full state + actions
- [ ] tiers.js exports getTier() and computeMileStats() correctly
- [ ] generator.js produces valid 7-day week for every tier
- [ ] pins.js hashes and verifies correctly
- [ ] supabase.js works for both Vite (process.env) and Expo (EXPO_PUBLIC_)
- [ ] swapDays preserves completion state
- [ ] resetWeek skips completed assignments
- [ ] postShoutout called automatically when completeWorkout succeeds
