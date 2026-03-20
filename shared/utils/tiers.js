export const TIERS = [
  { id: 'novice',  label: 'Novice',  minMilesPerWeek: 0,  badge: '\u{1F949}', color: '#CD7F32' },
  { id: 'jv1',     label: 'JV I',    minMilesPerWeek: 25, badge: '\u{1F948}', color: '#C0C0C0' },
  { id: 'jv2',     label: 'JV II',   minMilesPerWeek: 30, badge: '\u{1F947}', color: '#FFD700' },
  { id: 'jv3',     label: 'JV III',  minMilesPerWeek: 35, badge: '\u{1FA99}', color: '#E5E4E2' },
  { id: 'varsity', label: 'Varsity', minMilesPerWeek: 40, badge: '\u{1F48E}', color: '#B9F2FF' },
];

/**
 * Determine tier from average miles per week.
 * Walks the TIERS array in reverse to find the highest qualifying tier.
 */
export function getTier(avgMilesPerWeek) {
  for (let i = TIERS.length - 1; i >= 0; i--) {
    if (avgMilesPerWeek >= TIERS[i].minMilesPerWeek) {
      return TIERS[i];
    }
  }
  return TIERS[0];
}

/**
 * Compute mileage stats from completed calendar assignments.
 *
 * @param {Array} completedAssignments - rows from calendar_assignments where completed = true
 * @param {Object} workoutsMap - { [workoutId]: { miles, ... } }
 * @returns {{ totalMiles: number, weeklyTotals: Object, avgMilesPerWeek: number, tier: Object }}
 */
export function computeMileStats(completedAssignments, workoutsMap) {
  const weeklyTotals = {};

  for (const a of completedAssignments) {
    const workout = workoutsMap[a.workout_id];
    if (!workout) continue;
    const miles = workout.miles || 0;
    weeklyTotals[a.week_num] = (weeklyTotals[a.week_num] || 0) + miles;
  }

  const weekNums = Object.keys(weeklyTotals).map(Number).sort((a, b) => b - a);
  const recentWeeks = weekNums.slice(0, 4);

  const totalMiles = Object.values(weeklyTotals).reduce((s, v) => s + v, 0);

  const recentTotal = recentWeeks.reduce((s, w) => s + weeklyTotals[w], 0);
  const avgMilesPerWeek = recentWeeks.length > 0 ? recentTotal / recentWeeks.length : 0;

  const tier = getTier(avgMilesPerWeek);

  return { totalMiles, weeklyTotals, avgMilesPerWeek, tier };
}
