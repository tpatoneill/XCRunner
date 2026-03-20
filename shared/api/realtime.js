import { supabase } from './supabase.js';

/**
 * Subscribe to new / updated posts for a team.
 * Returns an unsubscribe function.
 */
export function subscribeToPosts(teamId, onChange) {
  const channel = supabase
    .channel(`posts:team_id=eq.${teamId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'posts',
        filter: `team_id=eq.${teamId}`,
      },
      (payload) => onChange(payload)
    )
    .subscribe();

  return () => supabase.removeChannel(channel);
}

/**
 * Subscribe to poll vote changes.
 * Returns an unsubscribe function.
 */
export function subscribeToPollVotes(onChange) {
  const channel = supabase
    .channel('poll_votes')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'poll_votes',
      },
      (payload) => onChange(payload)
    )
    .subscribe();

  return () => supabase.removeChannel(channel);
}

/**
 * Subscribe to calendar assignment changes for a specific profile.
 * Returns an unsubscribe function.
 */
export function subscribeToCalendar(profileId, onChange) {
  const channel = supabase
    .channel(`calendar:profile_id=eq.${profileId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'calendar_assignments',
        filter: `profile_id=eq.${profileId}`,
      },
      (payload) => onChange(payload)
    )
    .subscribe();

  return () => supabase.removeChannel(channel);
}

/**
 * Subscribe to profile changes within a team.
 * Returns an unsubscribe function.
 */
export function subscribeToProfiles(teamId, onChange) {
  const channel = supabase
    .channel(`profiles:team_id=eq.${teamId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'profiles',
        filter: `team_id=eq.${teamId}`,
      },
      (payload) => onChange(payload)
    )
    .subscribe();

  return () => supabase.removeChannel(channel);
}
