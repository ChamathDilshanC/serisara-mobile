/**
 * @file queries.ts
 * @description Requests of the weather.
 * @author ChamathDilshanC
 * @created 2026-12-21
 * @lastModified 2026-12-21
 * @module features/weather/queries
 */
import { useQueries, useQuery } from '@tanstack/react-query';

import { api, type Schemas, unwrap } from '@/lib/api';
import type { Position } from '@/lib/geo';

type Summary = Schemas['WeatherSummary'];
/** By area. Null if there is no forecast for it. */
type Summaries = Record<string, Summary | null>;

/** The forecast changes every few hours. This only keeps "now" from getting old. */
const FRESH_MS = 15 * 60_000;
/** Areas of the forecast per degree. Each is about 5 kilometres wide. */
const AREAS_PER_DEGREE = 20;
/** The most that one request may ask for. */
const MAX_POINTS = 20;

/**
 * The middle of the area of the forecast. A more exact position would only tell the server where
 * somebody is, and places in the same area share one request.
 */
const toArea = ({ lat, lng }: Position): Position => ({
  lat: Math.round(lat * AREAS_PER_DEGREE) / AREAS_PER_DEGREE,
  lng: Math.round(lng * AREAS_PER_DEGREE) / AREAS_PER_DEGREE,
});

const keyOf = (position: Position) => {
  const { lat, lng } = toArea(position);
  return `${lat},${lng}`;
};

/**
 * The weather now, in the next 24 hours and in the next days.
 *
 * @param position - Null while it is unknown.
 */
export function useWeather(position: Position | null) {
  const query = position && toArea(position);
  return useQuery({
    queryKey: ['weather', query],
    queryFn: ({ signal }) => {
      if (!query) throw new Error('There is no position.');
      return unwrap(api.GET('/v1/weather', { params: { query }, signal }));
    },
    enabled: query !== null,
    staleTime: FRESH_MS,
  });
}

/** The areas of each group of points that no group before has. */
function toGroups(points: Position[]) {
  const seen = new Set<string>();
  const groups: string[][] = [];
  for (let start = 0; start < points.length; start += MAX_POINTS) {
    const areas = new Set(points.slice(start, start + MAX_POINTS).map(keyOf));
    // Sorted, so that another order of the same places needs no new request.
    const added = [...areas].filter((area) => !seen.has(area)).sort();
    added.forEach((area) => seen.add(area));
    if (added.length > 0) groups.push(added);
  }
  return groups;
}

async function fetchSummaries(areas: string[], signal: AbortSignal): Promise<Summaries> {
  const points = areas.map((area) => {
    const [lat = 0, lng = 0] = area.split(',').map(Number);
    return { lat, lng };
  });
  const { summaries } = await unwrap(
    api.POST('/v1/weather/summaries', { body: { points }, signal }),
  );
  return Object.fromEntries(areas.map((area, index) => [area, summaries[index] ?? null]));
}

/**
 * The weather now at many places.
 *
 * @param stored - Weather that is on the device. Nothing is requested then.
 * @returns A function that gives the weather of a place: undefined while it loads, null if there
 *   is no forecast.
 */
export function useWeatherSummaries(points: Position[], stored: Summaries | null = null) {
  const summaries = useQueries({
    queries: (stored ? [] : toGroups(points)).map((areas) => ({
      queryKey: ['weather', 'summaries', areas],
      queryFn: ({ signal }: { signal: AbortSignal }) => fetchSummaries(areas, signal),
      staleTime: FRESH_MS,
    })),
    combine: (results): Summaries => Object.assign({}, stored, ...results.map(({ data }) => data)),
  });
  return { summaries, summaryOf: (position: Position) => summaries[keyOf(position)] };
}
