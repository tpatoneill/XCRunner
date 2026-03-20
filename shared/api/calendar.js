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
 * Handles cases where one or both days may not have assignments.
 */
export async function swapDays(profileId, weekNum, dow1, dow2) {
  const { data: rows, error: fetchErr } = await supabase
    .from('calendar_assignments')
    .select('*')
    .eq('profile_id', profileId)
    .eq('week_num', weekNum)
    .in('day_of_week', [dow1, dow2]);

  if (fetchErr) throw fetchErr;

  const a = rows?.find((r) => r.day_of_week === dow1) || null;
  const b = rows?.find((r) => r.day_of_week === dow2) || null;

  // Nothing to swap
  if (!a && !b) return;

  const ops = [];

  if (a && b) {
    // Both exist — swap their workout_id and completion state
    ops.push(
      supabase.from('calendar_assignments').update({
        workout_id: b.workout_id, completed: b.completed, completed_at: b.completed_at,
      }).eq('id', a.id),
      supabase.from('calendar_assignments').update({
        workout_id: a.workout_id, completed: a.completed, completed_at: a.completed_at,
      }).eq('id', b.id),
    );
  } else if (a && !b) {
    // Only dow1 has an assignment — move it to dow2
    ops.push(
      supabase.from('calendar_assignments').upsert({
        profile_id: profileId, week_num: weekNum, day_of_week: dow2,
        workout_id: a.workout_id, completed: a.completed, completed_at: a.completed_at,
      }, { onConflict: 'profile_id,week_num,day_of_week' }),
      supabase.from('calendar_assignments').delete().eq('id', a.id),
    );
  } else if (!a && b) {
    // Only dow2 has an assignment — move it to dow1
    ops.push(
      supabase.from('calendar_assignments').upsert({
        profile_id: profileId, week_num: weekNum, day_of_week: dow1,
        workout_id: b.workout_id, completed: b.completed, completed_at: b.completed_at,
      }, { onConflict: 'profile_id,week_num,day_of_week' }),
      supabase.from('calendar_assignments').delete().eq('id', b.id),
    );
  }

  const results = await Promise.all(ops);
  for (const { error } of results) {
    if (error) throw error;
  }
}

/**
 * Remove a workout assignment from a specific day.
 */
export async function removeAssignment(profileId, weekNum, dayOfWeek) {
  const { error } = await supabase
    .from('calendar_assignments')
    .delete()
    .eq('profile_id', profileId)
    .eq('week_num', weekNum)
    .eq('day_of_week', dayOfWeek);

  if (error) throw error;
}

/**
 * Uncomplete a workout (set completed back to false).
 */
export async function uncompleteWorkout(profileId, weekNum, dayOfWeek) {
  const { data, error } = await supabase
    .from('calendar_assignments')
    .update({ completed: false, completed_at: null })
    .eq('profile_id', profileId)
    .eq('week_num', weekNum)
    .eq('day_of_week', dayOfWeek)
    .select()
    .single();

  if (error) throw error;
  return data;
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
