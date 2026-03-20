import { supabase } from './supabase.js';
import { verifyPin } from '../utils/pins.js';

/**
 * Log in by selecting a profile and verifying its PIN.
 * Uses Supabase Auth with email/password under the hood —
 * the "email" is derived from the profile id and the "password" is the raw PIN.
 */
export async function login(profileId, pin) {
  // 1. Fetch the profile to verify the PIN hash
  const { data: profile, error: profileErr } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', profileId)
    .single();

  if (profileErr) throw profileErr;
  if (!profile) throw new Error('Profile not found');

  const valid = verifyPin(pin, profile.pin_hash);
  if (!valid) throw new Error('Invalid PIN');

  // 2. Sign in via Supabase Auth (email derived from profile id)
  const email = `${profileId}@xcrunner.local`;
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password: pin,
  });

  if (error) throw error;

  return { session: data.session, profile };
}

/**
 * Register a new auth account for a profile.
 * Called once when a profile is first created.
 */
export async function register(profileId, pin) {
  const email = `${profileId}@xcrunner.local`;
  const { data, error } = await supabase.auth.signUp({
    email,
    password: pin,
  });

  if (error) throw error;
  return data;
}

/**
 * Log out the current user.
 */
export async function logout() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

/**
 * Get the current session (or null).
 */
export async function getSession() {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  return data.session;
}

/**
 * Listen for auth state changes.
 * Returns an unsubscribe function.
 */
export function onAuthStateChange(callback) {
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(session);
  });
  return data.subscription.unsubscribe;
}
