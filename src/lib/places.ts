/**
 * @file places.ts
 * @description Picks places around a position the way the API does. Used offline and by mock
 *   mode.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module lib/places
 */
import type { Schemas } from '@/lib/api';

import { distanceBetween, type Position } from './geo';

export interface NearbyOptions {
  radiusM: number;
  sort: Schemas['PlaceSort'];
  category?: string | null;
  isGemsOnly?: boolean;
}

/** As many as the API returns. */
const MAX_PLACES = 50;

export function selectNearby(
  places: Schemas['CuratedPlaceDetails'][],
  from: Position,
  { radiusM, sort, category = null, isGemsOnly = false }: NearbyOptions,
): Schemas['NearbyPlace'][] {
  const found = places
    .map(({ photos, tips: _tips, ...place }) => ({
      ...place,
      photo_url: photos[0]?.url ?? null,
      photo: photos[0] ?? null,
      distance_m: Math.round(distanceBetween(from, place)),
    }))
    .filter((place) => place.distance_m <= radiusM)
    .filter((place) => !category || place.category === category)
    .filter((place) => !isGemsOnly || place.is_hidden_gem)
    .sort((a, b) => a.distance_m - b.distance_m);
  if (sort === 'popular') {
    found.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0) || b.reviews_count - a.reviews_count);
  }
  // Stored places have no date. The newest have the highest numbers only in mock mode.
  if (sort === 'latest') found.sort((a, b) => b.id.localeCompare(a.id));
  return found.slice(0, MAX_PLACES);
}
