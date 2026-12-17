/**
 * @file savedPlaces.ts
 * @description Saved places on the device, with a copy of each place for the time without a
 *   connection.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module features/favorites/savedPlaces
 */
import { api, ApiError, type Schemas, unwrap } from '@/lib/api';
import {
  enqueue,
  getDatabase,
  type OutboxHandler,
  readStoredPlace,
  transaction,
} from '@/lib/offline';
import { isSignedIn } from '@/stores/session';

import { readFavorites, writeFavorite } from './remote';

type Place = Schemas['CuratedPlaceDetails'];

export interface SavedPlace {
  id: string;
  /** Null until the place has been read once. */
  place: Place | null;
}

const COPY_AGE_MS = 24 * 3_600_000;
/** Few at a time, so that the copies never use up the rate limit of the API. */
const COPIES_PER_SYNC = 20;

/** The last saved first. */
export async function listSavedPlaces(userId: string): Promise<SavedPlace[]> {
  const database = await getDatabase();
  const rows = await database.getAllAsync<{ place_id: string; place: string | null }>(
    `select place_id, coalesce(place, (
       select place from pack_places where pack_places.place_id = favorites.place_id limit 1
     )) as place
     from favorites where user_id = ? order by saved_at desc, rowid desc`,
    [userId],
  );
  return rows.map(({ place_id, place }) => ({
    id: place_id,
    place: place ? readStoredPlace(place) : null,
  }));
}

/** Saves the place, or removes it if it is saved. Quick taps wait for each other. */
export async function togglePlace(userId: string, placeId: string) {
  await transaction(async (database) => {
    const { changes } = await database.runAsync(
      'delete from favorites where user_id = ? and place_id = ?',
      [userId, placeId],
    );
    const isSaved = changes === 0;
    if (isSaved) {
      await database.runAsync(
        'insert into favorites (user_id, place_id, saved_at) values (?, ?, ?)',
        [userId, placeId, new Date().toISOString()],
      );
    }
    await enqueue(database, { userId, kind: 'favorite', target: placeId, body: { isSaved } });
  });
}

export const favoriteHandler: OutboxHandler = {
  send: ({ userId, target, body }) =>
    writeFavorite(userId, target, (body as { isSaved: boolean }).isSaved),
};

async function copyPlace(placeId: string) {
  const place = await unwrap(
    api.GET('/v1/discover/places/{place_id}', { params: { path: { place_id: placeId } } }),
  ).catch((error: unknown) => {
    // No longer published. The row stays, in case the place returns.
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  });
  await transaction((database) =>
    // Without the row, because the user signed out or changed their mind, nothing is written.
    database.runAsync('update favorites set place = ?, copied_at = ? where place_id = ?', [
      place ? JSON.stringify(place) : null,
      new Date().toISOString(),
      placeId,
    ]),
  );
}

/** Brings the saved places in line with the server. Call it after the push. */
export async function pullSavedPlaces(userId: string) {
  const ids = JSON.stringify(await readFavorites(userId));
  await transaction(async (database) => {
    if (!isSignedIn(userId)) return;
    // Places with a waiting change keep the state that the user sees.
    const waiting = `select target from outbox where user_id = ? and kind = 'favorite'`;
    await database.runAsync(
      `delete from favorites where user_id = ?
         and place_id not in (select value from json_each(?))
         and place_id not in (${waiting})`,
      [userId, ids, userId],
    );
    await database.runAsync(
      `insert or ignore into favorites (user_id, place_id, saved_at)
       select ?, value, ? from json_each(?) where value not in (${waiting})`,
      [userId, new Date().toISOString(), ids, userId],
    );
  });
  const database = await getDatabase();
  const outdated = await database.getAllAsync<{ place_id: string }>(
    `select place_id from favorites
     where user_id = ? and (copied_at is null or copied_at < ?) limit ?`,
    [userId, new Date(Date.now() - COPY_AGE_MS).toISOString(), COPIES_PER_SYNC],
  );
  for (const { place_id } of outdated) await copyPlace(place_id);
}
