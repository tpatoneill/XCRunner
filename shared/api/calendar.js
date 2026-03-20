import { supabase } from './supabase.js';

/**
 * Assign (or reassign) a workout to a specific day.
 * Uses upsert keyed on (profile_id, week_num, day_of_week).
 */
export async function assignWorkout(profileId, weekNum, dayOfWeek, workoutId) {
  const { data, error } = await supabase
    .from('calendar_assignments')
    .upsert(
      {
        profile_id: profileId,
        week_num: weekNum,
        day_of_week: dayOfWeek,
        workout_id: workoutId,
        completed: false,
        completed_at: null,
      },
      { onConflict: 'profile_id,week_num,day_of_week' }
    )
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Mark a day's assignment as completed.
 */
export async function completeWorkout(profileId, weekNum, dayOfWeek) {
  const { data, error } = await supabase
    .from('calendar_assignments')
    .update({ completed: true, completed_at: new Date().toISOString() })
    .eq('profile_id', profileId)
    .eq('week_num', weekNum)
    .eq('day_of_week', dayOfWeek)
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Swap workout_ids AND completion states between two days in the same week.
 */
export async function swapDays(profileId, weekNum, dow1, dow2) {
  // Fetch both assignments
  const { data: rows, error: fetchErr } = await supabase
    .from('calendar_assignments')
    .select('*')
    .eq('profile_id', profileId)
    .eq('week_num', weekNum)
    .in('day_of_week', [dow1, dow2]);

  if (fetchErr) throw fetchErr;

  const a = rows.find((r) => r.day_of_week === dow1);
  const b = rows.find((r) => r.day_of_week === dow2);

  if (!a || !b) throw new Error('Both days must have assignments to swap');

  // Swap workout_id and completion state
  const updates = [
    supabase
      .from('calendar_assignments')
      .update({
        workout_id: b.workout_id,
        completed: b.completed,
        completed_at: b.completed_at,
      })
      .eq('id', a.id),
    supabase
      .from('calendar_assignments')
      .update({
        workout_id: a.workout_id,
        completed: a.completed,
        completed_at: a.completed_at,
      })
      .eq('id', b.id),
  ];

  const results = await Promise.all(updates);
  for (const { error } of results) {
    if (error) throw error;
  }
}

/**
 * Delete all non-completed assignments for a given week.
 */
export async function resetWeek(profileId, weekNum) {
  const { error } = await supabase
    .from('calendar_assignments')
    .delete()
    .eq('profile_id', profileId)
    .eq('week_num', weekNum)
    .eq('completed', false);

  if (error) throw error;
}

/**
 * Get all assignments for a specific week.
 */
export async function getWeekAssignments(profileId, weekNum) {
  const { data, error } = await supabase
    .from('calendar_assignments')
    .select('*, workouts(*)')
    .eq('profile_id', profileId)
    .eq('week_num', weekNum)
    .order('day_of_week');

  if (error) throw error;
  return data;
}

/**
 * Get all assignments for a profile across all weeks.
 */
export async function getAllAssignments(profileId) {
  const { data, error } = await supabase
    .from('calendar_assignments')
    .select('*, workouts(*)')
    .eq('profile_id', profileId)
    .order('week_num')
    .order('day_of_week');

  if (error) throw error;
  return data;
}
