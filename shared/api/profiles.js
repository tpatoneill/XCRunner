import { supabase } from './supabase.js';

/**
 * Get a profile by id.
 */
export async function getProfile(profileId) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', profileId)
    .single();

  if (error) throw error;
  return data;
}

/**
 * Update profile fields (name, avatar_url, etc.).
 */
export async function updateProfile(profileId, updates) {
  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', profileId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Upload a profile photo to Supabase Storage and update avatar_url.
 *
 * @param {string} profileId
 * @param {File|Blob} file - the image file
 * @param {string} fileName - e.g. 'avatar.jpg'
 * @returns {Object} updated profile
 */
export async function uploadPhoto(profileId, file, fileName) {
  const path = `avatars/${profileId}/${fileName}`;

  const { error: uploadErr } = await supabase.storage
    .from('photos')
    .upload(path, file, { upsert: true });

  if (uploadErr) throw uploadErr;

  const { data: urlData } = supabase.storage
    .from('photos')
    .getPublicUrl(path);

  const avatar_url = urlData.publicUrl;

  return updateProfile(profileId, { avatar_url });
}
