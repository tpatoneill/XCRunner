import { supabase } from './supabase.js';
import { POST_TYPES } from '../constants.js';

/**
 * Get all posts for a team, newest first.
 * Joins profile info and poll_options with vote counts.
 */
export async function getPosts(teamId) {
  const { data, error } = await supabase
    .from('posts')
    .select('*, profiles(id, name, avatar_url), poll_options(id, label, votes:poll_votes(count))')
    .eq('team_id', teamId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data;
}

/**
 * Create a generic post (text, photo, shoutout, etc.).
 */
export async function createPost(teamId, profileId, type, content, photoUrl = null) {
  const row = {
    team_id: teamId,
    profile_id: profileId,
    type,
    content,
  };
  if (photoUrl) row.photo_url = photoUrl;

  const { data, error } = await supabase
    .from('posts')
    .insert(row)
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Delete a post by id.
 */
export async function deletePost(postId) {
  const { error } = await supabase
    .from('posts')
    .delete()
    .eq('id', postId);

  if (error) throw error;
}

/**
 * Post an automatic shoutout when a workout is completed.
 */
export async function postShoutout(teamId, profileId, workoutName, miles) {
  const content = `Completed ${workoutName} — ${miles} mi`;
  return createPost(teamId, profileId, POST_TYPES.SHOUTOUT, content);
}

/**
 * Create a poll post with options.
 */
export async function createPoll(teamId, profileId, question, options) {
  // 1. Create the poll post
  const post = await createPost(teamId, profileId, POST_TYPES.POLL, question);

  // 2. Insert poll options
  const optionRows = options.map((label) => ({
    post_id: post.id,
    label,
  }));

  const { data: pollOptions, error } = await supabase
    .from('poll_options')
    .insert(optionRows)
    .select();

  if (error) throw error;

  return { ...post, poll_options: pollOptions };
}

/**
 * Cast a vote on a poll option.
 * One vote per user per poll is enforced by a unique constraint on (poll_option_id, profile_id)
 * at the database level — but we also remove any previous vote on the same poll client-side.
 */
export async function vote(pollOptionId, profileId) {
  // Find which post this option belongs to
  const { data: option, error: optErr } = await supabase
    .from('poll_options')
    .select('post_id')
    .eq('id', pollOptionId)
    .single();

  if (optErr) throw optErr;

  // Remove any existing vote by this user on the same poll
  const { data: siblingOptions } = await supabase
    .from('poll_options')
    .select('id')
    .eq('post_id', option.post_id);

  if (siblingOptions && siblingOptions.length > 0) {
    const siblingIds = siblingOptions.map((o) => o.id);
    await supabase
      .from('poll_votes')
      .delete()
      .in('poll_option_id', siblingIds)
      .eq('profile_id', profileId);
  }

  // Insert new vote
  const { data, error } = await supabase
    .from('poll_votes')
    .insert({ poll_option_id: pollOptionId, profile_id: profileId })
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Get aggregated poll results for a post.
 */
export async function getPollResults(postId) {
  const { data, error } = await supabase
    .from('poll_options')
    .select('id, label, votes:poll_votes(count)')
    .eq('post_id', postId);

  if (error) throw error;
  return data;
}
