// Built-in XC Summer Training Plan workouts
// 3 groups × 5 week-blocks × 4 workout types = 60 workouts

export const GROUPS = [
  { id: 'varsity', label: 'Varsity (Group 1)' },
  { id: 'jv', label: 'JV (Group 2)' },
  { id: 'novice', label: 'Novice (Group 3)' },
];

export const WEEK_BLOCKS = [
  { id: 'wk1-2', label: 'Weeks 1/2', weeks: [1, 2] },
  { id: 'wk3-4', label: 'Weeks 3/4', weeks: [3, 4] },
  { id: 'wk5-6', label: 'Weeks 5/6', weeks: [5, 6] },
  { id: 'wk7-8', label: 'Weeks 7/8', weeks: [7, 8] },
  { id: 'wk9-10', label: 'Weeks 9/10', weeks: [9, 10] },
];

// Colors by workout type
const COLORS = {
  base: '#185FA5',
  long: '#854F0B',
  tempo: '#A32D2D',
  rest: '#888780',
};

export const BUILTIN_WORKOUTS = [
  // ============================================================
  // VARSITY (Group 1) — 35-55 miles/week
  // Boys: base 7:00-7:15, long 7:30, tempo 6:00
  // Girls: base 7:30-7:45, long 8:00, tempo 7:15
  // ============================================================

  // Weeks 1/2 (35-40 miles)
  {
    group: 'varsity', weekBlock: 'wk1-2', type: 'base',
    name: 'V Base Run (Wk 1-2)',
    duration: '40-45 min',
    distance: 6,
    pace: 'Boys 7:00-7:15/mi, Girls 7:30-7:45/mi',
    notes: 'Easy conversational pace. Build your aerobic base.',
    color: COLORS.base,
  },
  {
    group: 'varsity', weekBlock: 'wk1-2', type: 'long',
    name: 'V Long Run (Wk 1-2)',
    duration: '60 min',
    distance: 8,
    pace: 'Boys 7:30/mi, Girls 8:00/mi',
    notes: 'Steady effort, slower than base pace. Saturday run.',
    color: COLORS.long,
  },
  {
    group: 'varsity', weekBlock: 'wk1-2', type: 'tempo',
    name: 'V Tempo Run (Wk 1-2)',
    duration: '12 min tempo + 10 min CD',
    distance: 2,
    pace: 'Boys 6:00/mi, Girls 7:15/mi',
    notes: '12 minutes at tempo pace, then 10 minute cooldown jog.',
    color: COLORS.tempo,
  },
  {
    group: 'varsity', weekBlock: 'wk1-2', type: 'rest',
    name: 'Rest Day',
    duration: 'Off',
    distance: 0,
    notes: 'Full rest. Hydrate and stretch.',
    color: COLORS.rest,
  },

  // Weeks 3/4 (40-45 miles)
  {
    group: 'varsity', weekBlock: 'wk3-4', type: 'base',
    name: 'V Base Run (Wk 3-4)',
    duration: '45-50 min',
    distance: 7,
    pace: 'Boys 7:00-7:15/mi, Girls 7:30-7:45/mi',
    notes: 'Easy conversational pace. Increasing volume.',
    color: COLORS.base,
  },
  {
    group: 'varsity', weekBlock: 'wk3-4', type: 'long',
    name: 'V Long Run (Wk 3-4)',
    duration: '65 min',
    distance: 9,
    pace: 'Boys 7:30/mi, Girls 8:00/mi',
    notes: 'Steady effort, slower than base pace.',
    color: COLORS.long,
  },
  {
    group: 'varsity', weekBlock: 'wk3-4', type: 'tempo',
    name: 'V Tempo Run (Wk 3-4)',
    duration: '15 min tempo + 10 min CD',
    distance: 3,
    pace: 'Boys 6:00/mi, Girls 7:15/mi',
    notes: '15 minutes at tempo pace, then 10 minute cooldown jog.',
    color: COLORS.tempo,
  },
  {
    group: 'varsity', weekBlock: 'wk3-4', type: 'rest',
    name: 'Rest Day',
    duration: 'Off',
    distance: 0,
    notes: 'Full rest. Hydrate and stretch.',
    color: COLORS.rest,
  },

  // Weeks 5/6 (45-50 miles)
  {
    group: 'varsity', weekBlock: 'wk5-6', type: 'base',
    name: 'V Base Run (Wk 5-6)',
    duration: '45-50 min',
    distance: 7,
    pace: 'Boys 7:00-7:15/mi, Girls 7:30-7:45/mi',
    notes: 'Easy conversational pace. Maintaining volume.',
    color: COLORS.base,
  },
  {
    group: 'varsity', weekBlock: 'wk5-6', type: 'long',
    name: 'V Long Run (Wk 5-6)',
    duration: '70 min',
    distance: 10,
    pace: 'Boys 7:30/mi, Girls 8:00/mi',
    notes: 'Longest long run block. Stay steady.',
    color: COLORS.long,
  },
  {
    group: 'varsity', weekBlock: 'wk5-6', type: 'tempo',
    name: 'V Tempo Run (Wk 5-6)',
    duration: '15-18 min tempo + 10 min CD',
    distance: 3,
    pace: 'Boys 6:00/mi, Girls 7:15/mi',
    notes: '15-18 minutes at tempo pace, then 10 minute cooldown.',
    color: COLORS.tempo,
  },
  {
    group: 'varsity', weekBlock: 'wk5-6', type: 'rest',
    name: 'Rest Day',
    duration: 'Off',
    distance: 0,
    notes: 'Full rest. Hydrate and stretch.',
    color: COLORS.rest,
  },

  // Weeks 7/8 (50-55 miles)
  {
    group: 'varsity', weekBlock: 'wk7-8', type: 'base',
    name: 'V Base Run (Wk 7-8)',
    duration: '50-55 min',
    distance: 8,
    pace: 'Boys 7:00-7:15/mi, Girls 7:30-7:45/mi',
    notes: 'Peak volume base runs.',
    color: COLORS.base,
  },
  {
    group: 'varsity', weekBlock: 'wk7-8', type: 'long',
    name: 'V Long Run (Wk 7-8)',
    duration: '75 min',
    distance: 10,
    pace: 'Boys 7:30/mi, Girls 8:00/mi',
    notes: 'Peak long run. Stay controlled.',
    color: COLORS.long,
  },
  {
    group: 'varsity', weekBlock: 'wk7-8', type: 'tempo',
    name: 'V Tempo Run (Wk 7-8)',
    duration: '18-20 min tempo + 10 min CD',
    distance: 3,
    pace: 'Boys 6:00/mi, Girls 7:15/mi',
    notes: '18-20 minutes at tempo pace, then 10 minute cooldown.',
    color: COLORS.tempo,
  },
  {
    group: 'varsity', weekBlock: 'wk7-8', type: 'rest',
    name: 'Rest Day',
    duration: 'Off',
    distance: 0,
    notes: 'Full rest. Hydrate and stretch.',
    color: COLORS.rest,
  },

  // Weeks 9/10 (50-55 miles)
  {
    group: 'varsity', weekBlock: 'wk9-10', type: 'base',
    name: 'V Base Run (Wk 9-10)',
    duration: '50-55 min',
    distance: 8,
    pace: 'Boys 7:00-7:15/mi, Girls 7:30-7:45/mi',
    notes: 'Maintain peak volume into August.',
    color: COLORS.base,
  },
  {
    group: 'varsity', weekBlock: 'wk9-10', type: 'long',
    name: 'V Long Run (Wk 9-10)',
    duration: '75 min',
    distance: 10,
    pace: 'Boys 7:30/mi, Girls 8:00/mi',
    notes: 'Final long run block before August workouts.',
    color: COLORS.long,
  },
  {
    group: 'varsity', weekBlock: 'wk9-10', type: 'tempo',
    name: 'V Tempo Run (Wk 9-10)',
    duration: '18-20 min tempo + 10 min CD',
    distance: 3,
    pace: 'Boys 6:00/mi, Girls 7:15/mi',
    notes: '18-20 minutes at tempo pace, then 10 minute cooldown.',
    color: COLORS.tempo,
  },
  {
    group: 'varsity', weekBlock: 'wk9-10', type: 'rest',
    name: 'Rest Day',
    duration: 'Off',
    distance: 0,
    notes: 'Full rest. Hydrate and stretch.',
    color: COLORS.rest,
  },

  // ============================================================
  // JV (Group 2) — 30-45 miles/week
  // Boys: base 7:30-7:45, long 8:00, tempo 6:30
  // Girls: base 8:00-8:15, long 8:30, tempo 7:45
  // ============================================================

  // Weeks 1/2
  {
    group: 'jv', weekBlock: 'wk1-2', type: 'base',
    name: 'JV Base Run (Wk 1-2)',
    duration: '30-35 min',
    distance: 4,
    pace: 'Boys 7:30-7:45/mi, Girls 8:00-8:15/mi',
    notes: 'Easy conversational pace. Build your base.',
    color: COLORS.base,
  },
  {
    group: 'jv', weekBlock: 'wk1-2', type: 'long',
    name: 'JV Long Run (Wk 1-2)',
    duration: '45 min',
    distance: 6,
    pace: 'Boys 8:00/mi, Girls 8:30/mi',
    notes: 'Steady effort, slower than base pace.',
    color: COLORS.long,
  },
  {
    group: 'jv', weekBlock: 'wk1-2', type: 'tempo',
    name: 'JV Tempo Run (Wk 1-2)',
    duration: '12 min tempo + 10 min CD',
    distance: 2,
    pace: 'Boys 6:30/mi, Girls 7:45/mi',
    notes: '12 minutes at tempo pace, then 10 minute cooldown.',
    color: COLORS.tempo,
  },
  {
    group: 'jv', weekBlock: 'wk1-2', type: 'rest',
    name: 'Rest Day',
    duration: 'Off',
    distance: 0,
    notes: 'Full rest. Hydrate and stretch.',
    color: COLORS.rest,
  },

  // Weeks 3/4
  {
    group: 'jv', weekBlock: 'wk3-4', type: 'base',
    name: 'JV Base Run (Wk 3-4)',
    duration: '35-40 min',
    distance: 5,
    pace: 'Boys 7:30-7:45/mi, Girls 8:00-8:15/mi',
    notes: 'Easy conversational pace. Increasing volume.',
    color: COLORS.base,
  },
  {
    group: 'jv', weekBlock: 'wk3-4', type: 'long',
    name: 'JV Long Run (Wk 3-4)',
    duration: '50 min',
    distance: 6,
    pace: 'Boys 8:00/mi, Girls 8:30/mi',
    notes: 'Steady effort, slower than base pace.',
    color: COLORS.long,
  },
  {
    group: 'jv', weekBlock: 'wk3-4', type: 'tempo',
    name: 'JV Tempo Run (Wk 3-4)',
    duration: '15 min tempo + 10 min CD',
    distance: 2,
    pace: 'Boys 6:30/mi, Girls 7:45/mi',
    notes: '15 minutes at tempo pace, then 10 minute cooldown.',
    color: COLORS.tempo,
  },
  {
    group: 'jv', weekBlock: 'wk3-4', type: 'rest',
    name: 'Rest Day',
    duration: 'Off',
    distance: 0,
    notes: 'Full rest. Hydrate and stretch.',
    color: COLORS.rest,
  },

  // Weeks 5/6
  {
    group: 'jv', weekBlock: 'wk5-6', type: 'base',
    name: 'JV Base Run (Wk 5-6)',
    duration: '35-40 min',
    distance: 5,
    pace: 'Boys 7:30-7:45/mi, Girls 8:00-8:15/mi',
    notes: 'Easy conversational pace.',
    color: COLORS.base,
  },
  {
    group: 'jv', weekBlock: 'wk5-6', type: 'long',
    name: 'JV Long Run (Wk 5-6)',
    duration: '55 min',
    distance: 7,
    pace: 'Boys 8:00/mi, Girls 8:30/mi',
    notes: 'Building long run endurance.',
    color: COLORS.long,
  },
  {
    group: 'jv', weekBlock: 'wk5-6', type: 'tempo',
    name: 'JV Tempo Run (Wk 5-6)',
    duration: '18 min tempo + 10 min CD',
    distance: 3,
    pace: 'Boys 6:30/mi, Girls 7:45/mi',
    notes: '18 minutes at tempo pace, then 10 minute cooldown.',
    color: COLORS.tempo,
  },
  {
    group: 'jv', weekBlock: 'wk5-6', type: 'rest',
    name: 'Rest Day',
    duration: 'Off',
    distance: 0,
    notes: 'Full rest. Hydrate and stretch.',
    color: COLORS.rest,
  },

  // Weeks 7/8
  {
    group: 'jv', weekBlock: 'wk7-8', type: 'base',
    name: 'JV Base Run (Wk 7-8)',
    duration: '40-45 min',
    distance: 6,
    pace: 'Boys 7:30-7:45/mi, Girls 8:00-8:15/mi',
    notes: 'Peak volume base runs.',
    color: COLORS.base,
  },
  {
    group: 'jv', weekBlock: 'wk7-8', type: 'long',
    name: 'JV Long Run (Wk 7-8)',
    duration: '60 min',
    distance: 8,
    pace: 'Boys 8:00/mi, Girls 8:30/mi',
    notes: 'Peak long run distance.',
    color: COLORS.long,
  },
  {
    group: 'jv', weekBlock: 'wk7-8', type: 'tempo',
    name: 'JV Tempo Run (Wk 7-8)',
    duration: '20 min tempo + 10 min CD',
    distance: 3,
    pace: 'Boys 6:30/mi, Girls 7:45/mi',
    notes: '20 minutes at tempo pace, then 10 minute cooldown.',
    color: COLORS.tempo,
  },
  {
    group: 'jv', weekBlock: 'wk7-8', type: 'rest',
    name: 'Rest Day',
    duration: 'Off',
    distance: 0,
    notes: 'Full rest. Hydrate and stretch.',
    color: COLORS.rest,
  },

  // Weeks 9/10
  {
    group: 'jv', weekBlock: 'wk9-10', type: 'base',
    name: 'JV Base Run (Wk 9-10)',
    duration: '40-45 min',
    distance: 6,
    pace: 'Boys 7:30-7:45/mi, Girls 8:00-8:15/mi',
    notes: 'Maintain peak volume into August.',
    color: COLORS.base,
  },
  {
    group: 'jv', weekBlock: 'wk9-10', type: 'long',
    name: 'JV Long Run (Wk 9-10)',
    duration: '60 min',
    distance: 8,
    pace: 'Boys 8:00/mi, Girls 8:30/mi',
    notes: 'Final long run block.',
    color: COLORS.long,
  },
  {
    group: 'jv', weekBlock: 'wk9-10', type: 'tempo',
    name: 'JV Tempo Run (Wk 9-10)',
    duration: '20 min tempo + 10 min CD',
    distance: 3,
    pace: 'Boys 6:30/mi, Girls 7:45/mi',
    notes: '20 minutes at tempo pace, then 10 minute cooldown.',
    color: COLORS.tempo,
  },
  {
    group: 'jv', weekBlock: 'wk9-10', type: 'rest',
    name: 'Rest Day',
    duration: 'Off',
    distance: 0,
    notes: 'Full rest. Hydrate and stretch.',
    color: COLORS.rest,
  },

  // ============================================================
  // NOVICE (Group 3) — 15-25 miles/week
  // Base pace: conversational
  // Long run: slower than base
  // Tempo: faster than base
  // ============================================================

  // Weeks 1/2
  {
    group: 'novice', weekBlock: 'wk1-2', type: 'base',
    name: 'N Base Run (Wk 1-2)',
    duration: '15-20 min',
    distance: 2,
    pace: 'Conversational pace',
    notes: 'Easy effort — you should be able to talk comfortably.',
    color: COLORS.base,
  },
  {
    group: 'novice', weekBlock: 'wk1-2', type: 'long',
    name: 'N Long Run (Wk 1-2)',
    duration: '25 min',
    distance: 3,
    pace: 'Slower than base pace',
    notes: 'Go slower than your normal easy pace. Build endurance.',
    color: COLORS.long,
  },
  {
    group: 'novice', weekBlock: 'wk1-2', type: 'tempo',
    name: 'N Tempo Run (Wk 1-2)',
    duration: '5 min tempo + 5 min base',
    distance: 1,
    pace: 'Faster than base, then back to base',
    notes: '5 min at tempo (faster than base), then 5 min at base pace.',
    color: COLORS.tempo,
  },
  {
    group: 'novice', weekBlock: 'wk1-2', type: 'rest',
    name: 'Rest Day',
    duration: 'Off',
    distance: 0,
    notes: 'Full rest. Hydrate and stretch.',
    color: COLORS.rest,
  },

  // Weeks 3/4
  {
    group: 'novice', weekBlock: 'wk3-4', type: 'base',
    name: 'N Base Run (Wk 3-4)',
    duration: '15-20 min',
    distance: 2,
    pace: 'Conversational pace',
    notes: 'Easy effort — you should be able to talk comfortably.',
    color: COLORS.base,
  },
  {
    group: 'novice', weekBlock: 'wk3-4', type: 'long',
    name: 'N Long Run (Wk 3-4)',
    duration: '25 min',
    distance: 3,
    pace: 'Slower than base pace',
    notes: 'Go slower than your normal easy pace.',
    color: COLORS.long,
  },
  {
    group: 'novice', weekBlock: 'wk3-4', type: 'tempo',
    name: 'N Tempo Run (Wk 3-4)',
    duration: '5 min tempo + 5 min base',
    distance: 1,
    pace: 'Faster than base, then back to base',
    notes: '5 min at tempo, then 5 min at base pace.',
    color: COLORS.tempo,
  },
  {
    group: 'novice', weekBlock: 'wk3-4', type: 'rest',
    name: 'Rest Day',
    duration: 'Off',
    distance: 0,
    notes: 'Full rest. Hydrate and stretch.',
    color: COLORS.rest,
  },

  // Weeks 5/6
  {
    group: 'novice', weekBlock: 'wk5-6', type: 'base',
    name: 'N Base Run (Wk 5-6)',
    duration: '20-25 min',
    distance: 3,
    pace: 'Conversational pace',
    notes: 'Increasing duration. Stay comfortable.',
    color: COLORS.base,
  },
  {
    group: 'novice', weekBlock: 'wk5-6', type: 'long',
    name: 'N Long Run (Wk 5-6)',
    duration: '30 min',
    distance: 4,
    pace: 'Slower than base pace',
    notes: 'Building long run endurance.',
    color: COLORS.long,
  },
  {
    group: 'novice', weekBlock: 'wk5-6', type: 'tempo',
    name: 'N Tempo Run (Wk 5-6)',
    duration: '10 min tempo + 5 min base',
    distance: 2,
    pace: 'Faster than base, then back to base',
    notes: '10 min at tempo, then 5 min cooldown at base pace.',
    color: COLORS.tempo,
  },
  {
    group: 'novice', weekBlock: 'wk5-6', type: 'rest',
    name: 'Rest Day',
    duration: 'Off',
    distance: 0,
    notes: 'Full rest. Hydrate and stretch.',
    color: COLORS.rest,
  },

  // Weeks 7/8
  {
    group: 'novice', weekBlock: 'wk7-8', type: 'base',
    name: 'N Base Run (Wk 7-8)',
    duration: '20-25 min',
    distance: 3,
    pace: 'Conversational pace',
    notes: 'Maintaining increased volume.',
    color: COLORS.base,
  },
  {
    group: 'novice', weekBlock: 'wk7-8', type: 'long',
    name: 'N Long Run (Wk 7-8)',
    duration: '30 min',
    distance: 4,
    pace: 'Slower than base pace',
    notes: 'Maintaining long run distance.',
    color: COLORS.long,
  },
  {
    group: 'novice', weekBlock: 'wk7-8', type: 'tempo',
    name: 'N Tempo Run (Wk 7-8)',
    duration: '10 min tempo + 5 min base',
    distance: 2,
    pace: 'Faster than base, then back to base',
    notes: '10 min at tempo, then 5 min cooldown at base pace.',
    color: COLORS.tempo,
  },
  {
    group: 'novice', weekBlock: 'wk7-8', type: 'rest',
    name: 'Rest Day',
    duration: 'Off',
    distance: 0,
    notes: 'Full rest. Hydrate and stretch.',
    color: COLORS.rest,
  },

  // Weeks 9/10
  {
    group: 'novice', weekBlock: 'wk9-10', type: 'base',
    name: 'N Base Run (Wk 9-10)',
    duration: '20-25 min',
    distance: 3,
    pace: 'Conversational pace',
    notes: 'Final base block before August workouts.',
    color: COLORS.base,
  },
  {
    group: 'novice', weekBlock: 'wk9-10', type: 'long',
    name: 'N Long Run (Wk 9-10)',
    duration: '35 min',
    distance: 4,
    pace: 'Slower than base pace',
    notes: 'Longest novice long run. Stay controlled.',
    color: COLORS.long,
  },
  {
    group: 'novice', weekBlock: 'wk9-10', type: 'tempo',
    name: 'N Tempo Run (Wk 9-10)',
    duration: '10 min tempo + 5 min base',
    distance: 2,
    pace: 'Faster than base, then back to base',
    notes: '10 min at tempo, then 5 min cooldown at base pace.',
    color: COLORS.tempo,
  },
  {
    group: 'novice', weekBlock: 'wk9-10', type: 'rest',
    name: 'Rest Day',
    duration: 'Off',
    distance: 0,
    notes: 'Full rest. Hydrate and stretch.',
    color: COLORS.rest,
  },
];

/**
 * Get built-in workouts for a specific group and week block.
 * @param {string} group - 'varsity' | 'jv' | 'novice'
 * @param {number} weekNum - 1-10
 * @returns {object[]} workouts for that group/week
 */
export function getBuiltinWorkoutsForWeek(group, weekNum) {
  const block = WEEK_BLOCKS.find(b => b.weeks.includes(weekNum));
  if (!block) return [];
  return BUILTIN_WORKOUTS.filter(w => w.group === group && w.weekBlock === block.id);
}

/**
 * Get all built-in workouts for a group.
 */
export function getBuiltinWorkoutsForGroup(group) {
  return BUILTIN_WORKOUTS.filter(w => w.group === group);
}

/**
 * Generate a 7-day week schedule from built-in workouts.
 * Structure: Mon=base, Tue=tempo, Wed=base, Thu=tempo, Fri=base, Sat=long, Sun=rest
 * @param {string} group - 'varsity' | 'jv' | 'novice'
 * @param {number} weekNum - 1-10
 * @returns {{ days: object[], total: number }}
 */
export function generateWeekFromPlan(group, weekNum) {
  const workouts = getBuiltinWorkoutsForWeek(group, weekNum);
  const base = workouts.find(w => w.type === 'base');
  const long = workouts.find(w => w.type === 'long');
  const tempo = workouts.find(w => w.type === 'tempo');
  const rest = workouts.find(w => w.type === 'rest');

  if (!base || !long || !tempo || !rest) return null;

  const days = [
    base,   // Mon
    tempo,  // Tue
    base,   // Wed
    tempo,  // Thu
    base,   // Fri
    long,   // Sat
    rest,   // Sun
  ];

  const total = days.reduce((s, d) => s + (d.distance || 0), 0);
  return { days, total };
}
