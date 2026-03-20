import { supabase } from './supabase.js';
import { verifyPin } from '../utils/pins.js';

// Supabase Auth requires 6+ char passwords; pad our 4-digit PIN.
const toPassword = (pin) => `xcr_${pin}_pin`;

/**
 * Log in by selecting a profile and verifying its PIN.
 */
export async function login(profileId, pin) {
  // 1. Fetch the profile to verify the PIN hash (use anon read or post-auth)
  const { data: profile, error: profileErr } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', profileId)
    .single();

  if (profileErr) throw profileErr;
  if (!profile) throw new Error('Profile not found');

  const valid = verifyPin(pin, profile.pin_hash);
  if (!valid) throw new Error('Invalid PIN');

  // 2. Sign in via Supabase Auth
  const email = `${profileId}@xcrunner.local`;
  const password = toPassword(pin);
  let { data, error } = await supabase.auth.signInWithPassword({ email, password });

  // If no auth account exists yet (member added by coach), create one now
  if (error && error.message?.includes('Invalid login credentials')) {
    const { data: signUpData, error: signUpErr } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { profile_id: profileId } },
    });
    if (signUpErr) throw signUpErr;
    data = signUpData;
  } else if (error) {
    throw error;
  }

  return { session: data.session, profile };
}

/**
 * Register a new auth account and create the profile row in one flow.
 * Returns { session, profile }.
 */
export async function registerAndCreateProfile(profileId, pin, profileData) {
  const email = `${profileId}@xcrunner.local`;

  // 1. Sign up — this authenticates us immediately (Supabase auto-confirms by default)
  const { data: authData, error: signUpErr } = await supabase.auth.signUp({
    email,
    password: toPassword(pin),
    options: {
      data: { profile_id: profileId },
    },
  });

  if (signUpErr) throw signUpErr;

  // 2. Now we're authenticated — insert the profile row
  const { data: profile, error: profileErr } = await supabase
    .from('profiles')
    .insert({ id: profileId, ...profileData })
    .select()
    .single();

  if (profileErr) throw profileErr;

  return { session: authData.session, profile };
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
