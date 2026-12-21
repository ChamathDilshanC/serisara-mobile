/**
 * @file server.ts
 * @description The API of mock mode: answers requests from fixtures, with the paths, statuses and
 *   errors of the real one.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-21
 * @module lib/api/mock/server
 */
import { MOCK_CODE } from '@/lib/auth/mock';
import { selectNearby } from '@/lib/places';

import type { Schemas } from '../client';
import { PLACES, REGIONS, SINHALA_NAMES, TOWNS } from './places';
import { explore, SIGHTS } from './explore';
import { computeRoutes } from './routes';
import {
  createTrip,
  deleteTrip,
  forgetTrips,
  listTrips,
  readTrip,
  replaceStops,
  updateTrip,
} from './trips';
import { summariesAt, weatherAt } from './weather';

/** Long enough to see loading states. Tests do not wait. */
const DELAY_MS = process.env.NODE_ENV === 'test' ? 0 : 400;
const DEFAULT_RADIUS_M = 10_000;
const MAX_SUGGESTIONS = 5;

interface Call {
  id: string;
  query: URLSearchParams;
  headers: Headers;
  /** The client is typed from the same schema, so the body is trusted here. */
  body: never;
}
interface Reply {
  status?: number;
  body?: unknown;
}
type Handler = (call: Call) => Reply;

function problem(status: number, type: string, detail: string): Reply {
  return {
    status,
    body: { type, title: type, status, detail, request_id: 'mock' } satisfies Schemas['Problem'],
  };
}

const ok = <T>(body: T): Reply => ({ body });
const missing = (type = 'not_found') => problem(404, type, 'This does not exist.');

function nearby({ query }: Call): Reply {
  const from = { lat: Number(query.get('lat')), lng: Number(query.get('lng')) };
  const places = selectNearby(PLACES, from, {
    radiusM: Number(query.get('radius_m') ?? DEFAULT_RADIUS_M),
    sort: (query.get('sort') as Schemas['PlaceSort'] | null) ?? 'distance',
    category: query.get('category'),
    isGemsOnly: query.get('hidden_gems_only') === 'true',
  });
  return ok<Schemas['NearbyResponse']>({ places });
}

/** Finds our own places by the start of any word, like the real API. */
function searchOwn(text: string, language: string | null): Schemas['OwnSuggestion'][] {
  return PLACES.flatMap(({ id, name, category, district, lat, lng }) => {
    const sinhala = SINHALA_NAMES[id] ?? name;
    const isMatch = [name, sinhala].some((known) => ` ${known.toLowerCase()}`.includes(` ${text}`));
    const shown = language === 'si' ? sinhala : name;
    return isMatch ? [{ id, name: shown, category, district, lat, lng }] : [];
  }).slice(0, MAX_SUGGESTIONS);
}

function autocomplete({ query }: Call): Reply {
  const text = (query.get('q') ?? '').toLowerCase();
  const suggestions = TOWNS.filter((town) => town.name.toLowerCase().includes(text))
    .slice(0, MAX_SUGGESTIONS)
    .map(({ name, address, ...town }) => ({
      ...town,
      main_text: name,
      secondary_text: address ?? '',
    }));
  return ok<Schemas['AutocompleteResponse']>({
    own_places: searchOwn(text, query.get('language')),
    suggestions,
  });
}

function bundle({ id, headers }: Call): Reply {
  const region = REGIONS.find((candidate) => candidate.id === id);
  if (!region) return missing();
  if (headers.get('If-None-Match') === `"${region.version}"`) return { status: 304 };
  const [west, south, east, north] = region.bbox;
  const places = PLACES.filter(
    ({ lat, lng }) => lat >= south && lat <= north && lng >= west && lng <= east,
  );
  return ok<Schemas['OfflineBundle']>({
    region,
    places,
    urls_expire_at: new Date(Date.now() + 3_600_000).toISOString(),
  });
}

function tripRoute({ id }: Call): Reply {
  const trip = readTrip(id);
  if (!trip) return missing();
  const [origin, ...rest] = trip.stops;
  const destination = rest.pop();
  if (!origin || !destination) {
    return problem(409, 'trip_not_routable', 'A route needs at least two stops.');
  }
  return ok(
    computeRoutes({
      origin,
      destination,
      stops: rest,
      travel_mode: trip.travel_mode,
      departure_time: 'now',
      optimize_order: false,
      include_steps: false,
      language: 'en',
    }),
  );
}

/** The name and the saved places lie in the storage of the app, which empties it afterwards. */
function deleteAccount({ body }: Call): Reply {
  if ((body as Schemas['DeleteAccount']).code !== MOCK_CODE) {
    return problem(422, 'invalid_code', 'The code is wrong or has expired.');
  }
  forgetTrips();
  return { status: 204 };
}

/** Runs a handler for an existing trip, or answers 404. */
function withTrip(handle: (trip: Schemas['Trip'], call: Call) => Reply): Handler {
  return (call) => {
    const trip = readTrip(call.id);
    return trip ? handle(trip, call) : missing();
  };
}

const HANDLERS: [string, RegExp, Handler][] = [
  ['GET', /^\/v1\/discover\/nearby$/, nearby],
  [
    'GET',
    /^\/v1\/discover\/places\/([^/]+)$/,
    ({ id }) => {
      const found = PLACES.find((place) => place.id === id);
      return found ? ok(found) : missing('place_not_found');
    },
  ],
  ['GET', /^\/v1\/places\/autocomplete$/, autocomplete],
  [
    'GET',
    /^\/v1\/places\/([^/]+)$/,
    ({ id }) => {
      const found = [...TOWNS, ...SIGHTS].find((place) => place.provider_place_id === id);
      return found ? ok(found) : missing('place_not_found');
    },
  ],
  ['GET', /^\/v1\/explore$/, ({ query, headers }) => ok(explore(query, headers))],
  ['POST', /^\/v1\/weather\/summaries$/, ({ body }) => ok(summariesAt(body))],
  [
    'GET',
    /^\/v1\/weather$/,
    ({ query }) => ok(weatherAt(Number(query.get('lat')), Number(query.get('lng')))),
  ],
  ['POST', /^\/v1\/routes\/compute$/, ({ body }) => ok(computeRoutes(body))],
  ['GET', /^\/v1\/trips$/, () => ok(listTrips())],
  [
    'POST',
    /^\/v1\/trips$/,
    ({ body, headers }) => ({
      status: 201,
      body: createTrip(body, headers.get('Idempotency-Key')),
    }),
  ],
  ['GET', /^\/v1\/trips\/([^/]+)$/, withTrip((trip) => ok(trip))],
  ['PATCH', /^\/v1\/trips\/([^/]+)$/, withTrip((trip, { body }) => ok(updateTrip(trip, body)))],
  [
    'DELETE',
    /^\/v1\/trips\/([^/]+)$/,
    withTrip((trip) => {
      deleteTrip(trip.id);
      return { status: 204 };
    }),
  ],
  [
    'PUT',
    /^\/v1\/trips\/([^/]+)\/stops$/,
    withTrip((trip, { body }) => ok(replaceStops(trip, (body as Schemas['StopsReplace']).stops))),
  ],
  ['POST', /^\/v1\/trips\/([^/]+)\/route$/, tripRoute],
  ['POST', /^\/v1\/me\/deletion-code$/, () => ({ status: 204 })],
  ['DELETE', /^\/v1\/me$/, deleteAccount],
  ['GET', /^\/v1\/offline\/regions$/, () => ok<Schemas['OfflineRegions']>({ regions: REGIONS })],
  ['GET', /^\/v1\/offline\/regions\/([^/]+)\/bundle$/, bundle],
];

/** Everything else needs an account, because it counts towards a limit or belongs to one person. */
const OPEN_TO_GUESTS = /^\/v1\/(discover\/|explore|weather)/;

/** Answers a request the way the API would. */
export async function answer(request: Request): Promise<Response> {
  if (DELAY_MS > 0) await new Promise((resolve) => setTimeout(resolve, DELAY_MS));
  const url = new URL(request.url);
  const text = request.method === 'GET' ? '' : await request.text();
  const isAllowed = OPEN_TO_GUESTS.test(url.pathname) || request.headers.has('Authorization');
  let reply = isAllowed ? missing() : problem(401, 'unauthorized', 'Sign in first.');
  for (const [method, pattern, handle] of isAllowed ? HANDLERS : []) {
    const match = method === request.method ? pattern.exec(url.pathname) : null;
    if (match) {
      reply = handle({
        id: decodeURIComponent(match[1] ?? ''),
        query: url.searchParams,
        headers: request.headers,
        body: (text ? JSON.parse(text) : undefined) as never,
      });
      break;
    }
  }
  const status = reply.status ?? 200;
  return new Response(reply.body === undefined ? null : JSON.stringify(reply.body), {
    status,
    headers: { 'Content-Type': status < 400 ? 'application/json' : 'application/problem+json' },
  });
}
