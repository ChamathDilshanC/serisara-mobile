/**
 * @file queries.ts
 * @description Requests of the weather.
 * @author ChamathDilshanC
 * @created 2026-12-21
 * @lastModified 2026-12-21
 * @module features/weather/queries
 */
import { useQuery } from '@tanstack/react-query';

import { api, unwrap } from '@/lib/api';
import type { Position } from '@/lib/geo';

/** The forecast changes every few hours. This only keeps "now" from getting old. */
const FRESH_MS = 15 * 60_000;

/**
 * About 1 kilometre. The forecast covers areas of 5, so more would only tell the server where
 * somebody is, and ask again after a few steps.
 */
const roundPosition = ({ lat, lng }: Position): Position => ({
  lat: Math.round(lat * 100) / 100,
  lng: Math.round(lng * 100) / 100,
});

/** The weather now, in the next 24 hours and in the next days. */
export function useWeather(position: Position) {
  const query = roundPosition(position);
  return useQuery({
    queryKey: ['weather', query],
    queryFn: ({ signal }) => unwrap(api.GET('/v1/weather', { params: { query }, signal })),
    staleTime: FRESH_MS,
  });
}
