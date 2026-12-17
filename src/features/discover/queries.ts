/**
 * @file queries.ts
 * @description Queries for our own places.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module features/discover/queries
 */
import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { api, unwrap, type Schemas } from '@/lib/api';
import type { Position } from '@/lib/geo';

export type NearbyPlace = Schemas['NearbyPlace'];
export type DiscoverFilter = 'popular' | 'nearby' | 'gems' | 'latest';

export const DISCOVER_FILTERS: DiscoverFilter[] = ['popular', 'nearby', 'gems', 'latest'];

/** The largest radius the API allows. Curated places are still few. */
const MAX_RADIUS_M = 50_000;

interface Limits {
  category?: string | null;
  radiusM?: number;
}

const PARAMETERS = {
  popular: { sort: 'popular' },
  nearby: { sort: 'distance' },
  gems: { sort: 'popular', hidden_gems_only: true },
  latest: { sort: 'latest' },
} as const;

/** Places around a position. Pass null while the position is unknown. */
export function useNearbyPlaces(
  position: Position | null,
  filter: DiscoverFilter,
  { category = null, radiusM = MAX_RADIUS_M }: Limits = {},
) {
  const choice = [filter, category, radiusM].join();
  return useQuery({
    queryKey: ['places', 'nearby', position, choice],
    queryFn: async ({ signal }) => {
      if (!position) return [];
      const query = {
        ...position,
        ...PARAMETERS[filter],
        category: category ?? undefined,
        radius_m: radiusM,
      };
      const answer = await unwrap(api.GET('/v1/discover/nearby', { params: { query }, signal }));
      return answer.places;
    },
    enabled: position !== null,
    // Moving a little keeps the cards; another filter starts with the loading shapes.
    placeholderData: (previous, query) =>
      query?.queryKey.at(-1) === choice ? keepPreviousData(previous) : undefined,
  });
}
