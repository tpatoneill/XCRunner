import { WORKOUT_TYPES, DAY_NAMES } from '../constants.js';

/**
 * Tier-specific workout configuration.
 * targetMiles: approximate total weekly miles.
 * longRun: fixed Saturday long-run distance.
 * tempo: fixed tempo-run distance (Tue + Thu).
 */
const TIER_CONFIG = {
  novice:  { targetMiles: 20, longRun: 5,  tempo: 3 },
  jv1:     { targetMiles: 28, longRun: 7,  tempo: 4 },
  jv2:     { targetMiles: 32, longRun: 8,  tempo: 5 },
  jv3:     { targetMiles: 37, longRun: 10, tempo: 5 },
  varsity: { targetMiles: 50, longRun: 14, tempo: 7 },
};

/**
 * Day structure (fixed):
 *   Mon: base, Tue: tempo, Wed: base, Thu: tempo, Fri: base, Sat: long, Sun: rest
 */
const DAY_TYPES = [
  WORKOUT_TYPES.BASE,   // Mon
  WORKOUT_TYPES.TEMPO,  // Tue
  WORKOUT_TYPES.BASE,   // Wed
  WORKOUT_TYPES.TEMPO,  // Thu
  WORKOUT_TYPES.BASE,   // Fri
  WORKOUT_TYPES.LONG,   // Sat
  WORKOUT_TYPES.REST,   // Sun
];

/**
 * Generate a 7-day training week for a given tier.
 *
 * @param {string} tierId - one of 'novice', 'jv1', 'jv2', 'jv3', 'varsity'
 * @returns {{ days: Array<{ dayOfWeek: number, dayName: string, type: string, miles: number }>, total: number }}
 */
export function generateWeek(tierId) {
  const config = TIER_CONFIG[tierId];
  if (!config) {
    throw new Error(`Unknown tier: ${tierId}`);
  }

  const { targetMiles, longRun, tempo } = config;

  // Fixed miles accounted for: 2 tempo days + 1 long day
  const fixedMiles = tempo * 2 + longRun;

  // Remaining miles to split across 3 base days (Mon, Wed, Fri)
  const remainingForBase = targetMiles - fixedMiles;
  const avgBase = remainingForBase / 3;

  // Distribute with +/-1 random variation while keeping total consistent
  const baseVariations = [0, 0, 0].map(() => (Math.random() * 2 - 1)); // -1 to +1
  const variationSum = baseVariations.reduce((s, v) => s + v, 0);
  // Normalise so variations sum to 0 (total stays the same)
  const baseMiles = baseVariations.map((v) => {
    const adjusted = avgBase + (v - variationSum / 3);
    return Math.max(1, Math.round(adjusted * 10) / 10);
  });

  let baseIdx = 0;
  let total = 0;

  const days = DAY_TYPES.map((type, i) => {
    let miles = 0;
    if (type === WORKOUT_TYPES.BASE) {
      miles = baseMiles[baseIdx++];
    } else if (type === WORKOUT_TYPES.TEMPO) {
      miles = tempo;
    } else if (type === WORKOUT_TYPES.LONG) {
      miles = longRun;
    }
    // REST stays 0

    total += miles;

    return {
      dayOfWeek: i + 1,
      dayName: DAY_NAMES[i],
      type,
      miles: Math.round(miles * 10) / 10,
    };
  });

  return { days, total: Math.round(total * 10) / 10 };
}
