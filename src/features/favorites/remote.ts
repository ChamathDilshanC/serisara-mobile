/**
 * @file remote.ts
 * @description Saved places in Supabase, where row level security limits everybody to their own
 *   rows.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module features/favorites/remote
 */
import { ApiError } from '@/lib/api';
import { env } from '@/lib/env';
import { storage } from '@/lib/storage';
import { getSupabase } from '@/lib/supabase';

const MOCK_KEY = 'mock-favorites';

async function readMock(): Promise<string[]> {
  return JSON.parse((await storage.getItem(MOCK_KEY)) ?? '[]');
}

/** The outbox decides by the type of the error whether another try makes sense. */
function toApiError(status: number, message: string) {
  const type = status === 0 ? 'network' : status >= 500 ? 'service_unavailable' : 'refused';
  return new ApiError({ type, status, detail: message });
}

/** @throws ApiError if the list cannot be read. */
export async function readFavorites(userId: string): Promise<string[]> {
  if (env.apiMode === 'mock') return readMock();
  const { data, error, status } = await getSupabase()
    .from('favorites')
    .select('place_id')
    .eq('user_id', userId)
    .overrideTypes<{ place_id: string }[], { merge: false }>();
  if (error) throw toApiError(status, error.message);
  return data.map((row) => row.place_id);
}

/** Can be repeated safely. @throws ApiError if the change is refused or cannot be sent. */
export async function writeFavorite(userId: string, placeId: string, isSaved: boolean) {
  if (env.apiMode === 'mock') {
    const others = (await readMock()).filter((id) => id !== placeId);
    await storage.setItem(MOCK_KEY, JSON.stringify(isSaved ? [...others, placeId] : others));
    return;
  }
  const table = getSupabase().from('favorites');
  const { error, status } = isSaved
    ? await table.upsert({ user_id: userId, place_id: placeId }, { ignoreDuplicates: true })
    : await table.delete().eq('user_id', userId).eq('place_id', placeId);
  if (error) throw toApiError(status, error.message);
}
