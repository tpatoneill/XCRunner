import { supabase } from './supabase.js';

/**
 * Get all workouts in the library, optionally filtered by type.
 */
export async function getWorkouts(type = null) {
  let query = supabase.from('workouts').select('*').order('name');
  if (type) {
    query = query.eq('type', type);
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
