/**
 * @file repository.ts
 * @description Reads and changes the user's own profile. Row level security limits both to their
 *   own row.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module features/profile/repository
 */
import { env } from '@/lib/env';
import { storage } from '@/lib/storage';
import { getSupabase } from '@/lib/supabase';

export interface Profile {
  name: string | null;
  photoUrl: string | null;
}

/** The database refuses longer names. */
export const NAME_LENGTH = 80;

const MOCK_KEY = 'mock-profile-name';

/** @throws Error if the profile cannot be read. */
export async function getProfile(userId: string): Promise<Profile> {
  if (env.apiMode === 'mock') return { name: await storage.getItem(MOCK_KEY), photoUrl: null };
  const { data, error } = await getSupabase()
    .from('profiles')
    .select('display_name, avatar_url')
    .eq('id', userId)
    .single<{ display_name: string | null; avatar_url: string | null }>();
  if (error) throw error;
  return { name: data.display_name, photoUrl: data.avatar_url };
}

/** @throws Error if the name cannot be stored. */
export async function saveName(userId: string, name: string | null): Promise<void> {
  if (env.apiMode === 'mock') {
    await (name ? storage.setItem(MOCK_KEY, name) : storage.removeItem(MOCK_KEY));
    return;
  }
  const { error } = await getSupabase()
    .from('profiles')
    .update({ display_name: name })
    .eq('id', userId)
    // Without a row in the answer, a refused change would look like a success.
    .select('id')
    .single();
  if (error) throw error;
}
