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

  /**
   * Auto-generate a full week of workouts from the tier-based generator
   * and assign them to the calendar.
   */
  generateWeek: async (profileId, weekNum, tierId) => {
    const { days } = generateWeekUtil(tierId);

    // For each day, create or find a workout and assign it.
    // We assume workouts matching the generated specs already exist,
    // or we create ad-hoc assignments with inline workout creation.
    for (const day of days) {
      if (day.type === 'rest') continue;

      // Look for an existing workout or create one on the fly
      const { supabase } = await import('../api/supabase.js');

      // Try to find a matching workout
      const { data: existing } = await supabase
        .from('workouts')
        .select('id')
        .eq('type', day.type)
        .eq('miles', day.miles)
        .limit(1)
        .single();

      let workoutId;
      if (existing) {
        workoutId = existing.id;
      } else {
        // Create a new workout entry
        const name = `${day.type.charAt(0).toUpperCase() + day.type.slice(1)} ${day.miles}mi`;
        const { data: created, error } = await supabase
          .from('workouts')
          .insert({ name, type: day.type, miles: day.miles })
          .select()
          .single();
        if (error) throw error;
        workoutId = created.id;
      }

      await calendarApi.assignWorkout(profileId, weekNum, day.dayOfWeek, workoutId);
    }

    await get().loadWeek(profileId, weekNum);
  },
}));

export default useCalendarStore;
