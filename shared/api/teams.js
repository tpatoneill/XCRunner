import { supabase } from './supabase.js';

/**
 * Create a new team. The creating user becomes the coach.
 */
export async function createTeam(name, coachProfileId) {
  const { data, error } = await supabase
    .from('teams')
    .insert({ name, coach_id: coachProfileId })
    .select()
    .single();

  if (error) throw error;

  // Link the coach profile to the new team
  const { error: updateErr } = await supabase
    .from('profiles')
    .update({ team_id: data.id, role: 'coach' })
    .eq('id', coachProfileId);

  if (updateErr) throw updateErr;

  return data;
}

/**
 * Get a team by id.
 */
export async function getTeam(teamId) {
  const { data, error } = await supabase
    .from('teams')
    .select('*')
    .eq('id', teamId)
    .single();

  if (error) throw error;
  return data;
}

/**
 * Get all members of a team.
 */
export async function getMembers(teamId) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('team_id', teamId)
    .order('name');

  if (error) throw error;
  return data;
}

/**
 * Add a member to a team (coach only).
 */
export async function addMember(teamId, profileId) {
  const { data, error } = await supabase
    .from('profiles')
    .update({ team_id: teamId, role: 'member' })
    .eq('id', profileId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Remove a member from a team (coach only).
 */
export async function removeMember(profileId) {
  const { data, error } = await supabase
    .from('profiles')
    .update({ team_id: null, role: null })
    .eq('id', profileId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Transfer the coach role to another member.
 */
export async function transferCoach(teamId, currentCoachId, newCoachId) {
  // Demote current coach
  const { error: demoteErr } = await supabase
    .from('profiles')
    .update({ role: 'member' })
    .eq('id', currentCoachId);

  if (demoteErr) throw demoteErr;

  // Promote new coach
  const { error: promoteErr } = await supabase
    .from('profiles')
    .update({ role: 'coach' })
    .eq('id', newCoachId);

  if (promoteErr) throw promoteErr;

  // Update team record
  const { error: teamErr } = await supabase
    .from('teams')
    .update({ coach_id: newCoachId })
    .eq('id', teamId);

  if (teamErr) throw teamErr;
}
