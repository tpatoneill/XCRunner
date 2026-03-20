import { create } from 'zustand';
import * as calendarApi from '../api/calendar.js';
import * as chatApi from '../api/chat.js';
import { generateWeek as generateWeekUtil } from '../utils/generator.js';
import { WEEK_RANGE } from '../constants.js';

const useCalendarStore = create((set, get) => ({
  // State — assignments keyed by week number: { [weekNum]: assignment[] }
  assignments: {},
  selectedWeek: 1,
  loading: false,

  // Actions
  setSelectedWeek: (weekNum) => {
    const clamped = Math.max(WEEK_RANGE.min, Math.min(WEEK_RANGE.max, weekNum));
    set({ selectedWeek: clamped });
  },

  loadWeek: async (profileId, weekNum) => {
    set({ loading: true });
    try {
      const data = await calendarApi.getWeekAssignments(profileId, weekNum);
      set((state) => ({
        assignments: { ...state.assignments, [weekNum]: data },
      }));
    } finally {
      set({ loading: false });
    }
  },

  assignWorkout: async (profileId, weekNum, dayOfWeek, workoutId) => {
    const result = await calendarApi.assignWorkout(profileId, weekNum, dayOfWeek, workoutId);
    // Refresh the week
    await get().loadWeek(profileId, weekNum);
    return result;
  },

  /**
   * Mark a workout complete and post a shoutout to the team chat.
   */
  completeWorkout: async (profileId, weekNum, dayOfWeek, teamId) => {
    const result = await calendarApi.completeWorkout(profileId, weekNum, dayOfWeek);

    // Post shoutout if the assignment has workout details
    if (result.workout_id) {
      try {
        // Fetch the updated assignment with workout join to get name/miles
        const weekData = await calendarApi.getWeekAssignments(profileId, weekNum);
        const completed = weekData.find((a) => a.day_of_week === dayOfWeek);
        if (completed?.workouts && teamId) {
          await chatApi.postShoutout(
            teamId,
            profileId,
            completed.workouts.name,
            completed.workouts.miles
          );
        }
        set((state) => ({
          assignments: { ...state.assignments, [weekNum]: weekData },
        }));
      } catch (_) {
        // Shoutout is best-effort; don't block the completion
        await get().loadWeek(profileId, weekNum);
      }
    } else {
      await get().loadWeek(profileId, weekNum);
    }

    return result;
  },

  swapDays: async (profileId, weekNum, dow1, dow2) => {
    await calendarApi.swapDays(profileId, weekNum, dow1, dow2);
    await get().loadWeek(profileId, weekNum);
  },

  resetWeek: async (profileId, weekNum) => {
    await calendarApi.resetWeek(profileId, weekNum);
    await get().loadWeek(profileId, weekNum);
  },

  removeAssignment: async (profileId, weekNum, dayOfWeek) => {
    await calendarApi.removeAssignment(profileId, weekNum, dayOfWeek);
    await get().loadWeek(profileId, weekNum);
  },

  uncompleteWorkout: async (profileId, weekNum, dayOfWeek) => {
    await calendarApi.uncompleteWorkout(profileId, weekNum, dayOfWeek);
    await get().loadWeek(profileId, weekNum);
  },

  /**
   * Auto-generate a full week using built-in workouts from the database.
   * Finds workouts matching the week's training plan structure:
   * Mon=base, Tue=tempo, Wed=base, Thu=tempo, Fri=base, Sat=long, Sun=rest
   */
  generateWeek: async (profileId, weekNum, tierId) => {
    const { supabase } = await import('../api/supabase.js');

    // Fetch all built-in workouts
    const { data: builtins, error: fetchErr } = await supabase
      .from('workouts')
      .select('*')
      .eq('is_builtin', true);

    if (fetchErr) throw fetchErr;

    // Day structure: Mon=base, Tue=tempo, Wed=base, Thu=tempo, Fri=base, Sat=long, Sun=rest
    const dayTypes = ['base', 'tempo', 'base', 'tempo', 'base', 'long', 'rest'];

    // Find best matching workout for each type (pick one that matches the type)
    const byType = {};
    for (const w of builtins) {
      if (!byType[w.type]) byType[w.type] = [];
      byType[w.type].push(w);
    }

    // Check existing assignments to skip completed days
    const existing = await calendarApi.getWeekAssignments(profileId, weekNum);
    const completedDays = new Set(
      existing.filter((a) => a.completed).map((a) => a.day_of_week)
    );

    for (let i = 0; i < 7; i++) {
      const dow = i + 1;
      if (completedDays.has(dow)) continue; // Skip completed days

      const type = dayTypes[i];
      const candidates = byType[type];
      if (!candidates || candidates.length === 0) continue;

      // Pick a random workout of this type
      const workout = candidates[Math.floor(Math.random() * candidates.length)];
      await calendarApi.assignWorkout(profileId, weekNum, dow, workout.id);
    }

    await get().loadWeek(profileId, weekNum);
  },
}));

export default useCalendarStore;
