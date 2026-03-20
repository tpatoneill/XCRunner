import { supabase } from './supabase.js';

/**
 * Get all workouts in the library, optionally filtered by type.
 * Includes both user's custom workouts and built-in workouts.
 */
export async function getWorkouts(profileId = null, type = null) {
  // Get built-in workouts (available to everyone)
  let builtinQuery = supabase.from('workouts').select('*').eq('is_builtin', true).order('name');
  if (type) builtinQuery = builtinQuery.eq('type', type);

  // Get user's custom workouts
  let customQuery = profileId
    ? supabase.from('workouts').select('*').eq('profile_id', profileId).eq('is_builtin', false).order('name')
    : null;
  if (customQuery && type) customQuery = customQuery.eq('type', type);

  const [builtinRes, customRes] = await Promise.all([
    builtinQuery,
    customQuery || Promise.resolve({ data: [], error: null }),
  ]);

  if (builtinRes.error) throw builtinRes.error;
  if (customRes.error) throw customRes.error;

  return [...(builtinRes.data || []), ...(customRes.data || [])];
}

/**
 * Get only built-in workouts, optionally filtered by group.
 */
export async function getBuiltinWorkouts(group = null) {
  let query = supabase.from('workouts').select('*').eq('is_builtin', true).order('name');
  if (group) {
    query = query.ilike('name', `${group === 'varsity' ? 'V ' : group === 'jv' ? 'JV ' : 'N '}%`);
  }
  const { data, error } = await query;
  if (error) throw error;
  return data;
}

/**
 * Get a single workout by id.
 */
export async function getWorkout(workoutId) {
  const { data, error } = await supabase
    .from('workouts')
    .select('*')
    .eq('id', workoutId)
    .single();

  if (error) throw error;
  return data;
}

/**
 * Create a new workout in the library.
 */
export async function createWorkout({ name, type, miles, description }) {
  const { data, error } = await supabase
    .from('workouts')
    .insert({ name, type, miles, description })
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Update an existing workout.
 */
export async function updateWorkout(workoutId, updates) {
  const { data, error } = await supabase
    .from('workouts')
    .update(updates)
    .eq('id', workoutId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Delete a workout from the library.
 */
export async function deleteWorkout(workoutId) {
  const { error } = await supabase
    .from('workouts')
    .delete()
    .eq('id', workoutId);

  if (error) throw error;
}

/**
 * Get workouts as a lookup map { id: workout }.
 */
export async function getWorkoutsMap() {
  const workouts = await getWorkouts();
  const map = {};
  for (const w of workouts) {
    map[w.id] = w;
  }
  return map;
}
