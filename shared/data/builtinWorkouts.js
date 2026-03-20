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

const COLORS = {
  base: '#185FA5',
  long: '#854F0B',
  tempo: '#A32D2D',
  rest: '#888780',
};

export const BUILTIN_WORKOUTS = [
  // ============================================================
  // VARSITY (Group 1)
  // ============================================================

  // Weeks 1/2 (35-40 miles)
  { group: 'varsity', weekBlock: 'wk1-2', type: 'base', color: COLORS.base,
    name: 'Easy Run', duration: '40\u201345 min', distance: 6,
    pace: 'Boys 7:00\u20137:15/mi \u00b7 Girls 7:30\u20137:45/mi',
    notes: 'Comfortable conversational pace' },
  { group: 'varsity', weekBlock: 'wk1-2', type: 'long', color: COLORS.long,
    name: 'Long Run', duration: '60 min', distance: 8,
    pace: 'Boys 7:30/mi \u00b7 Girls 8:00/mi',
    notes: 'Steady effort, slower than base pace' },
  { group: 'varsity', weekBlock: 'wk1-2', type: 'tempo', color: COLORS.tempo,
    name: 'Tempo Run', duration: '12 min + 10 min cooldown', distance: 2,
    pace: 'Boys 6:00/mi \u00b7 Girls 7:15/mi',
    notes: '12 min at tempo pace, then 10 min cooldown jog' },
  { group: 'varsity', weekBlock: 'wk1-2', type: 'rest', color: COLORS.rest,
    name: 'Rest Day', duration: 'Off', distance: 0,
    notes: 'Full rest \u00b7 Hydrate and stretch' },

  // Weeks 3/4 (40-45 miles)
  { group: 'varsity', weekBlock: 'wk3-4', type: 'base', color: COLORS.base,
    name: 'Easy Run', duration: '45\u201350 min', distance: 7,
    pace: 'Boys 7:00\u20137:15/mi \u00b7 Girls 7:30\u20137:45/mi',
    notes: 'Comfortable conversational pace' },
  { group: 'varsity', weekBlock: 'wk3-4', type: 'long', color: COLORS.long,
    name: 'Long Run', duration: '65 min', distance: 9,
    pace: 'Boys 7:30/mi \u00b7 Girls 8:00/mi',
    notes: 'Steady effort, slower than base pace' },
  { group: 'varsity', weekBlock: 'wk3-4', type: 'tempo', color: COLORS.tempo,
    name: 'Tempo Run', duration: '15 min + 10 min cooldown', distance: 3,
    pace: 'Boys 6:00/mi \u00b7 Girls 7:15/mi',
    notes: '15 min at tempo pace, then 10 min cooldown jog' },
  { group: 'varsity', weekBlock: 'wk3-4', type: 'rest', color: COLORS.rest,
    name: 'Rest Day', duration: 'Off', distance: 0,
    notes: 'Full rest \u00b7 Hydrate and stretch' },

  // Weeks 5/6 (45-50 miles)
  { group: 'varsity', weekBlock: 'wk5-6', type: 'base', color: COLORS.base,
    name: 'Easy Run', duration: '45\u201350 min', distance: 7,
    pace: 'Boys 7:00\u20137:15/mi \u00b7 Girls 7:30\u20137:45/mi',
    notes: 'Comfortable conversational pace' },
  { group: 'varsity', weekBlock: 'wk5-6', type: 'long', color: COLORS.long,
    name: 'Long Run', duration: '70 min', distance: 10,
    pace: 'Boys 7:30/mi \u00b7 Girls 8:00/mi',
    notes: 'Steady effort, slower than base pace' },
  { group: 'varsity', weekBlock: 'wk5-6', type: 'tempo', color: COLORS.tempo,
    name: 'Tempo Run', duration: '15\u201318 min + 10 min cooldown', distance: 3,
    pace: 'Boys 6:00/mi \u00b7 Girls 7:15/mi',
    notes: '15\u201318 min at tempo pace, then 10 min cooldown jog' },
  { group: 'varsity', weekBlock: 'wk5-6', type: 'rest', color: COLORS.rest,
    name: 'Rest Day', duration: 'Off', distance: 0,
    notes: 'Full rest \u00b7 Hydrate and stretch' },

  // Weeks 7/8 (50-55 miles)
  { group: 'varsity', weekBlock: 'wk7-8', type: 'base', color: COLORS.base,
    name: 'Easy Run', duration: '50\u201355 min', distance: 8,
    pace: 'Boys 7:00\u20137:15/mi \u00b7 Girls 7:30\u20137:45/mi',
    notes: 'Comfortable conversational pace' },
  { group: 'varsity', weekBlock: 'wk7-8', type: 'long', color: COLORS.long,
    name: 'Long Run', duration: '75 min', distance: 10,
    pace: 'Boys 7:30/mi \u00b7 Girls 8:00/mi',
    notes: 'Steady effort, slower than base pace' },
  { group: 'varsity', weekBlock: 'wk7-8', type: 'tempo', color: COLORS.tempo,
    name: 'Tempo Run', duration: '18\u201320 min + 10 min cooldown', distance: 3,
    pace: 'Boys 6:00/mi \u00b7 Girls 7:15/mi',
    notes: '18\u201320 min at tempo pace, then 10 min cooldown jog' },
  { group: 'varsity', weekBlock: 'wk7-8', type: 'rest', color: COLORS.rest,
    name: 'Rest Day', duration: 'Off', distance: 0,
    notes: 'Full rest \u00b7 Hydrate and stretch' },

  // Weeks 9/10 (50-55 miles)
  { group: 'varsity', weekBlock: 'wk9-10', type: 'base', color: COLORS.base,
    name: 'Easy Run', duration: '50\u201355 min', distance: 8,
    pace: 'Boys 7:00\u20137:15/mi \u00b7 Girls 7:30\u20137:45/mi',
    notes: 'Comfortable conversational pace' },
  { group: 'varsity', weekBlock: 'wk9-10', type: 'long', color: COLORS.long,
    name: 'Long Run', duration: '75 min', distance: 10,
    pace: 'Boys 7:30/mi \u00b7 Girls 8:00/mi',
    notes: 'Steady effort, slower than base pace' },
  { group: 'varsity', weekBlock: 'wk9-10', type: 'tempo', color: COLORS.tempo,
    name: 'Tempo Run', duration: '18\u201320 min + 10 min cooldown', distance: 3,
    pace: 'Boys 6:00/mi \u00b7 Girls 7:15/mi',
    notes: '18\u201320 min at tempo pace, then 10 min cooldown jog' },
  { group: 'varsity', weekBlock: 'wk9-10', type: 'rest', color: COLORS.rest,
    name: 'Rest Day', duration: 'Off', distance: 0,
    notes: 'Full rest \u00b7 Hydrate and stretch' },

  // ============================================================
  // JV (Group 2)
  // ============================================================

  // Weeks 1/2
  { group: 'jv', weekBlock: 'wk1-2', type: 'base', color: COLORS.base,
    name: 'Easy Run', duration: '30\u201335 min', distance: 4,
    pace: 'Boys 7:30\u20137:45/mi \u00b7 Girls 8:00\u20138:15/mi',
    notes: 'Comfortable conversational pace' },
  { group: 'jv', weekBlock: 'wk1-2', type: 'long', color: COLORS.long,
    name: 'Long Run', duration: '45 min', distance: 6,
    pace: 'Boys 8:00/mi \u00b7 Girls 8:30/mi',
    notes: 'Steady effort, slower than base pace' },
  { group: 'jv', weekBlock: 'wk1-2', type: 'tempo', color: COLORS.tempo,
    name: 'Tempo Run', duration: '12 min + 10 min cooldown', distance: 2,
    pace: 'Boys 6:30/mi \u00b7 Girls 7:45/mi',
    notes: '12 min at tempo pace, then 10 min cooldown jog' },
  { group: 'jv', weekBlock: 'wk1-2', type: 'rest', color: COLORS.rest,
    name: 'Rest Day', duration: 'Off', distance: 0,
    notes: 'Full rest \u00b7 Hydrate and stretch' },

  // Weeks 3/4
  { group: 'jv', weekBlock: 'wk3-4', type: 'base', color: COLORS.base,
    name: 'Easy Run', duration: '35\u201340 min', distance: 5,
    pace: 'Boys 7:30\u20137:45/mi \u00b7 Girls 8:00\u20138:15/mi',
    notes: 'Comfortable conversational pace' },
  { group: 'jv', weekBlock: 'wk3-4', type: 'long', color: COLORS.long,
    name: 'Long Run', duration: '50 min', distance: 6,
    pace: 'Boys 8:00/mi \u00b7 Girls 8:30/mi',
    notes: 'Steady effort, slower than base pace' },
  { group: 'jv', weekBlock: 'wk3-4', type: 'tempo', color: COLORS.tempo,
    name: 'Tempo Run', duration: '15 min + 10 min cooldown', distance: 2,
    pace: 'Boys 6:30/mi \u00b7 Girls 7:45/mi',
    notes: '15 min at tempo pace, then 10 min cooldown jog' },
  { group: 'jv', weekBlock: 'wk3-4', type: 'rest', color: COLORS.rest,
    name: 'Rest Day', duration: 'Off', distance: 0,
    notes: 'Full rest \u00b7 Hydrate and stretch' },

  // Weeks 5/6
  { group: 'jv', weekBlock: 'wk5-6', type: 'base', color: COLORS.base,
    name: 'Easy Run', duration: '35\u201340 min', distance: 5,
    pace: 'Boys 7:30\u20137:45/mi \u00b7 Girls 8:00\u20138:15/mi',
    notes: 'Comfortable conversational pace' },
  { group: 'jv', weekBlock: 'wk5-6', type: 'long', color: COLORS.long,
    name: 'Long Run', duration: '55 min', distance: 7,
    pace: 'Boys 8:00/mi \u00b7 Girls 8:30/mi',
    notes: 'Steady effort, slower than base pace' },
  { group: 'jv', weekBlock: 'wk5-6', type: 'tempo', color: COLORS.tempo,
    name: 'Tempo Run', duration: '18 min + 10 min cooldown', distance: 3,
    pace: 'Boys 6:30/mi \u00b7 Girls 7:45/mi',
    notes: '18 min at tempo pace, then 10 min cooldown jog' },
  { group: 'jv', weekBlock: 'wk5-6', type: 'rest', color: COLORS.rest,
    name: 'Rest Day', duration: 'Off', distance: 0,
    notes: 'Full rest \u00b7 Hydrate and stretch' },

  // Weeks 7/8
  { group: 'jv', weekBlock: 'wk7-8', type: 'base', color: COLORS.base,
    name: 'Easy Run', duration: '40\u201345 min', distance: 6,
    pace: 'Boys 7:30\u20137:45/mi \u00b7 Girls 8:00\u20138:15/mi',
    notes: 'Comfortable conversational pace' },
  { group: 'jv', weekBlock: 'wk7-8', type: 'long', color: COLORS.long,
    name: 'Long Run', duration: '60 min', distance: 8,
    pace: 'Boys 8:00/mi \u00b7 Girls 8:30/mi',
    notes: 'Steady effort, slower than base pace' },
  { group: 'jv', weekBlock: 'wk7-8', type: 'tempo', color: COLORS.tempo,
    name: 'Tempo Run', duration: '20 min + 10 min cooldown', distance: 3,
    pace: 'Boys 6:30/mi \u00b7 Girls 7:45/mi',
    notes: '20 min at tempo pace, then 10 min cooldown jog' },
  { group: 'jv', weekBlock: 'wk7-8', type: 'rest', color: COLORS.rest,
    name: 'Rest Day', duration: 'Off', distance: 0,
    notes: 'Full rest \u00b7 Hydrate and stretch' },

  // Weeks 9/10
  { group: 'jv', weekBlock: 'wk9-10', type: 'base', color: COLORS.base,
    name: 'Easy Run', duration: '40\u201345 min', distance: 6,
    pace: 'Boys 7:30\u20137:45/mi \u00b7 Girls 8:00\u20138:15/mi',
    notes: 'Comfortable conversational pace' },
  { group: 'jv', weekBlock: 'wk9-10', type: 'long', color: COLORS.long,
    name: 'Long Run', duration: '60 min', distance: 8,
    pace: 'Boys 8:00/mi \u00b7 Girls 8:30/mi',
    notes: 'Steady effort, slower than base pace' },
  { group: 'jv', weekBlock: 'wk9-10', type: 'tempo', color: COLORS.tempo,
    name: 'Tempo Run', duration: '20 min + 10 min cooldown', distance: 3,
    pace: 'Boys 6:30/mi \u00b7 Girls 7:45/mi',
    notes: '20 min at tempo pace, then 10 min cooldown jog' },
  { group: 'jv', weekBlock: 'wk9-10', type: 'rest', color: COLORS.rest,
    name: 'Rest Day', duration: 'Off', distance: 0,
    notes: 'Full rest \u00b7 Hydrate and stretch' },

  // ============================================================
  // NOVICE (Group 3)
  // ============================================================

  // Weeks 1/2
  { group: 'novice', weekBlock: 'wk1-2', type: 'base', color: COLORS.base,
    name: 'Easy Run', duration: '15\u201320 min', distance: 2,
    pace: 'Conversational pace',
    notes: 'Comfortable effort \u00b7 You should be able to talk' },
  { group: 'novice', weekBlock: 'wk1-2', type: 'long', color: COLORS.long,
    name: 'Long Run', duration: '25 min', distance: 3,
    pace: 'Slower than base pace',
    notes: 'Go slower than your normal easy pace' },
  { group: 'novice', weekBlock: 'wk1-2', type: 'tempo', color: COLORS.tempo,
    name: 'Tempo Run', duration: '5 min tempo + 5 min easy', distance: 1,
    pace: 'Faster than base pace',
    notes: '5 min at tempo, then 5 min at base pace' },
  { group: 'novice', weekBlock: 'wk1-2', type: 'rest', color: COLORS.rest,
    name: 'Rest Day', duration: 'Off', distance: 0,
    notes: 'Full rest \u00b7 Hydrate and stretch' },

  // Weeks 3/4
  { group: 'novice', weekBlock: 'wk3-4', type: 'base', color: COLORS.base,
    name: 'Easy Run', duration: '15\u201320 min', distance: 2,
    pace: 'Conversational pace',
    notes: 'Comfortable effort \u00b7 You should be able to talk' },
  { group: 'novice', weekBlock: 'wk3-4', type: 'long', color: COLORS.long,
    name: 'Long Run', duration: '25 min', distance: 3,
    pace: 'Slower than base pace',
    notes: 'Go slower than your normal easy pace' },
  { group: 'novice', weekBlock: 'wk3-4', type: 'tempo', color: COLORS.tempo,
    name: 'Tempo Run', duration: '5 min tempo + 5 min easy', distance: 1,
    pace: 'Faster than base pace',
    notes: '5 min at tempo, then 5 min at base pace' },
  { group: 'novice', weekBlock: 'wk3-4', type: 'rest', color: COLORS.rest,
    name: 'Rest Day', duration: 'Off', distance: 0,
    notes: 'Full rest \u00b7 Hydrate and stretch' },

  // Weeks 5/6
  { group: 'novice', weekBlock: 'wk5-6', type: 'base', color: COLORS.base,
    name: 'Easy Run', duration: '20\u201325 min', distance: 3,
    pace: 'Conversational pace',
    notes: 'Comfortable effort \u00b7 You should be able to talk' },
  { group: 'novice', weekBlock: 'wk5-6', type: 'long', color: COLORS.long,
    name: 'Long Run', duration: '30 min', distance: 4,
    pace: 'Slower than base pace',
    notes: 'Go slower than your normal easy pace' },
  { group: 'novice', weekBlock: 'wk5-6', type: 'tempo', color: COLORS.tempo,
    name: 'Tempo Run', duration: '10 min tempo + 5 min easy', distance: 2,
    pace: 'Faster than base pace',
    notes: '10 min at tempo, then 5 min cooldown at base pace' },
  { group: 'novice', weekBlock: 'wk5-6', type: 'rest', color: COLORS.rest,
    name: 'Rest Day', duration: 'Off', distance: 0,
    notes: 'Full rest \u00b7 Hydrate and stretch' },

  // Weeks 7/8
  { group: 'novice', weekBlock: 'wk7-8', type: 'base', color: COLORS.base,
    name: 'Easy Run', duration: '20\u201325 min', distance: 3,
    pace: 'Conversational pace',
    notes: 'Comfortable effort \u00b7 You should be able to talk' },
  { group: 'novice', weekBlock: 'wk7-8', type: 'long', color: COLORS.long,
    name: 'Long Run', duration: '30 min', distance: 4,
    pace: 'Slower than base pace',
    notes: 'Go slower than your normal easy pace' },
  { group: 'novice', weekBlock: 'wk7-8', type: 'tempo', color: COLORS.tempo,
    name: 'Tempo Run', duration: '10 min tempo + 5 min easy', distance: 2,
    pace: 'Faster than base pace',
    notes: '10 min at tempo, then 5 min cooldown at base pace' },
  { group: 'novice', weekBlock: 'wk7-8', type: 'rest', color: COLORS.rest,
    name: 'Rest Day', duration: 'Off', distance: 0,
    notes: 'Full rest \u00b7 Hydrate and stretch' },

  // Weeks 9/10
  { group: 'novice', weekBlock: 'wk9-10', type: 'base', color: COLORS.base,
    name: 'Easy Run', duration: '20\u201325 min', distance: 3,
    pace: 'Conversational pace',
    notes: 'Comfortable effort \u00b7 You should be able to talk' },
  { group: 'novice', weekBlock: 'wk9-10', type: 'long', color: COLORS.long,
    name: 'Long Run', duration: '35 min', distance: 4,
    pace: 'Slower than base pace',
    notes: 'Go slower than your normal easy pace' },
  { group: 'novice', weekBlock: 'wk9-10', type: 'tempo', color: COLORS.tempo,
    name: 'Tempo Run', duration: '10 min tempo + 5 min easy', distance: 2,
    pace: 'Faster than base pace',
    notes: '10 min at tempo, then 5 min cooldown at base pace' },
  { group: 'novice', weekBlock: 'wk9-10', type: 'rest', color: COLORS.rest,
    name: 'Rest Day', duration: 'Off', distance: 0,
    notes: 'Full rest \u00b7 Hydrate and stretch' },
];

/**
 * Get built-in workouts for a specific group and week block.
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
 * Mon=base, Tue=tempo, Wed=base, Thu=tempo, Fri=base, Sat=long, Sun=rest
 */
export function generateWeekFromPlan(group, weekNum) {
  const workouts = getBuiltinWorkoutsForWeek(group, weekNum);
  const base = workouts.find(w => w.type === 'base');
  const long = workouts.find(w => w.type === 'long');
  const tempo = workouts.find(w => w.type === 'tempo');
  const rest = workouts.find(w => w.type === 'rest');

  if (!base || !long || !tempo || !rest) return null;

  const days = [base, tempo, base, tempo, base, long, rest];
  const total = days.reduce((s, d) => s + (d.distance || 0), 0);
  return { days, total };
}
