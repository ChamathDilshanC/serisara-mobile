/**
 * @file places.ts
 * @description Our own places that are stored on the device: those of guide packs, and saved
 *   ones.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module lib/offline/places
 */
import type { Schemas } from '@/lib/api';
import type { Position } from '@/lib/geo';
import { type NearbyOptions, selectNearby } from '@/lib/places';

import { getDatabase } from './database';
import { photoUri } from './photos';

type Place = Schemas['CuratedPlaceDetails'];

/** Photos of packs are stored as paths inside the app, whose own folder can move. */
export function readStoredPlace(text: string): Place {
  const place = JSON.parse(text) as Place;
  return {
    ...place,
    photos: place.photos.map((photo) => ({ ...photo, url: photoUri(photo.url) })),
  };
}

/** A stored place, or null. Packs come first, because they have their photos with them. */
export async function findStoredPlace(id: string): Promise<Place | null> {
  const database = await getDatabase();
  const row = await database.getFirstAsync<{ place: string }>(
    `select place from (
       select place, 1 as rank from pack_places where place_id = $id
       union all
       select place, 2 as rank from favorites where place_id = $id and place is not null
     ) order by rank limit 1`,
    { $id: id },
  );
  return row ? readStoredPlace(row.place) : null;
}

/** Places of the stored packs around a position, like the API's list. Null without any pack. */
export async function findStoredNearby(
  position: Position,
  options: NearbyOptions,
): Promise<Schemas['NearbyPlace'][] | null> {
  const database = await getDatabase();
  const rows = await database.getAllAsync<{ place: string }>(
    // Regions can overlap.
    'select place from pack_places group by place_id',
  );
  return rows.length > 0
    ? selectNearby(
        rows.map((row) => readStoredPlace(row.place)),
        position,
        options,
      )
    : null;
}
