/**
 * @file items.ts
 * @description One list from our own places and those of the map provider.
 * @author ChamathDilshanC
 * @created 2026-12-21
 * @lastModified 2026-12-21
 * @module features/explore/items
 */
import type { Schemas } from '@/lib/api';
import { formatDate, formatTime } from '@/lib/format';

type OwnPlace = Schemas['NearbyPlace'];
type FoundPlace = Schemas['ExplorePlace'];

export type ExploreItem =
  { key: string; isOwn: true; place: OwnPlace } | { key: string; isOwn: false; place: FoundPlace };

export const SORTS = ['distance', 'known', 'gems'] as const;
export type Sort = (typeof SORTS)[number];

/** Fewer than this many places are a reason to offer a larger distance. */
export const FEW = 5;

type Compare<Place> = (a: Place, b: Place) => number;
const first = (a: boolean, b: boolean) => Number(b) - Number(a);

// Places that are equal keep the order of the API, which is by distance.
const OWN: Record<Sort, Compare<OwnPlace>> = {
  distance: (a, b) => a.distance_m - b.distance_m,
  known: (a, b) => (b.rating ?? 0) - (a.rating ?? 0) || b.reviews_count - a.reviews_count,
  gems: (a, b) => first(a.is_hidden_gem, b.is_hidden_gem),
};
const FOUND: Record<Sort, Compare<FoundPlace>> = {
  distance: (a, b) => a.distance_m - b.distance_m,
  known: (a, b) => first(a.is_known, b.is_known),
  gems: (a, b) => first(!a.is_known, !b.is_known),
};

/** Our own places always come first. */
export function toItems(answer: Schemas['ExploreResponse'], sort: Sort): ExploreItem[] {
  return [
    ...answer.own_places
      .slice()
      .sort(OWN[sort])
      .map((place) => ({ key: place.id, isOwn: true as const, place })),
    ...answer.places
      .slice()
      .sort(FOUND[sort])
      .map((place) => ({ key: place.provider_place_id, isOwn: false as const, place })),
  ];
}

/** "14:20", with the date in front if that was not today. */
export function formatSavedAt(savedAt: number) {
  const [day, now] = [savedAt, Date.now()].map(formatDate);
  const time = formatTime(new Date(savedAt).toISOString());
  return day === now ? time : `${day} ${time}`;
}
