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
/** A place and, if it is not now, the time somebody will be there. */
export type Moment = Position & { time?: string };
/** By area and time. Null if there is no forecast for it. */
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

/** Short enough for the change from night to day, long enough to share requests. */
const QUARTER_MS = 15 * 60_000;

const keyOf = ({ time, ...position }: Moment) => {
  const { lat, lng } = toArea(position);
  if (!time) return `${lat},${lng}`;
  const quarter = Math.floor(Date.parse(time) / QUARTER_MS) * QUARTER_MS;
  return `${lat},${lng},${new Date(quarter).toISOString()}`;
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

/** The keys of each group of points that no group before has. */
function toGroups(points: Moment[]) {
  const seen = new Set<string>();
  const groups: string[][] = [];
  for (let start = 0; start < points.length; start += MAX_POINTS) {
    const keys = new Set(points.slice(start, start + MAX_POINTS).map(keyOf));
    // Sorted, so that another order of the same places needs no new request.
    const added = [...keys].filter((key) => !seen.has(key)).sort();
    added.forEach((key) => seen.add(key));
    if (added.length > 0) groups.push(added);
  }
  return groups;
}

async function fetchSummaries(keys: string[], signal: AbortSignal): Promise<Summaries> {
  const points = keys.map((key) => {
    const [lat, lng, time] = key.split(',');
    return { lat: Number(lat), lng: Number(lng), ...(time ? { time } : {}) };
  });
  const { summaries } = await unwrap(
    api.POST('/v1/weather/summaries', { body: { points }, signal }),
  );
  return Object.fromEntries(keys.map((key, index) => [key, summaries[index] ?? null]));
}

/**
 * The weather at many places, now or at the time somebody will be there.
 *
 * @param stored - Weather that is on the device. Nothing is requested then.
 * @returns A function that gives the weather of a place: undefined while it loads, null if there
 *   is no forecast.
 */
export function useWeatherSummaries(points: Moment[], stored: Summaries | null = null) {
  const summaries = useQueries({
    queries: (stored ? [] : toGroups(points)).map((keys) => ({
      queryKey: ['weather', 'summaries', keys],
      queryFn: ({ signal }: { signal: AbortSignal }) => fetchSummaries(keys, signal),
      staleTime: FRESH_MS,
    })),
    combine: (results): Summaries => Object.assign({}, stored, ...results.map(({ data }) => data)),
  });
  return { summaries, summaryOf: (point: Moment) => summaries[keyOf(point)] };
}
