/**
 * @file mock.test.ts
 * @description Mock mode through the real client. It must follow the rules of the real API.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-21
 * @module lib/api/__tests__/mock
 */
import { api, unwrap, type Schemas, setTokenSource } from '@/lib/api';

const ELLA = { lat: 6.873, lng: 81.049 };
const KANDY = { lat: 7.291, lng: 80.636 };
const COLOMBO = { lat: 6.934, lng: 79.85 };

beforeAll(() => {
  setTokenSource(async () => 'mock-token');
  globalThis.fetch = jest.fn(() =>
    Promise.reject(new Error('Mock mode must not use the network.')),
  );
});
afterAll(() => expect(globalThis.fetch).not.toHaveBeenCalled());

const nearby = async (query: object = {}) => {
  const params = { query: { ...ELLA, radius_m: 50_000, ...query } };
  return (await unwrap(api.GET('/v1/discover/nearby', { params }))).places;
};

test('nearby places are sorted, filtered and limited to the radius', async () => {
  const places = await nearby();
  const distances = places.map((place) => place.distance_m);
  expect(places.length).toBeGreaterThan(2);
  expect(distances).toEqual([...distances].sort((a, b) => a - b));
  expect(Math.max(...distances)).toBeLessThanOrEqual(50_000);
  expect((await nearby({ category: 'waterfall' })).map((p) => p.category)).toEqual([
    'waterfall',
    'waterfall',
  ]);
  expect((await nearby({ hidden_gems_only: true })).every((p) => p.is_hidden_gem)).toBe(true);
  expect((await nearby({ sort: 'popular' }))[0]?.rating).toBe(4.8);
  expect((await nearby({ sort: 'latest' }))[0]?.name).toBe('Bambarakanda Falls');
});

test('an unknown place is a 404 with the code of the real API', async () => {
  const params = { path: { place_id: 'unknown' } };
  await expect(unwrap(api.GET('/v1/discover/places/{place_id}', { params }))).rejects.toMatchObject(
    { status: 404, type: 'place_not_found' },
  );
});

test('a suggestion leads to the details of the place', async () => {
  const { suggestions } = await unwrap(
    api.GET('/v1/places/autocomplete', { params: { query: { q: 'kan' } } }),
  );
  const id = suggestions[0]?.provider_place_id ?? '';
  const details = await unwrap(
    api.GET('/v1/places/{provider_place_id}', { params: { path: { provider_place_id: id } } }),
  );
  expect(details.name).toBe('Kandy');
});

test('our own places are found by the start of a word in English or Sinhala', async () => {
  const search = async (q: string, language: 'en' | 'si' = 'en') => {
    const params = { query: { q, language } };
    const { own_places } = await unwrap(api.GET('/v1/places/autocomplete', { params }));
    return own_places.map(({ name }) => name);
  };
  expect(await search('tooth')).toEqual(['Temple of the Tooth']);
  expect(await search('ooth')).toEqual([]);
  expect(await search('පිදු')).toEqual(['Pidurangala Rock']);
  expect(await search('ella', 'si')).toEqual(['ඇල්ල ගල']);
});

const ROUTE: Schemas['ComputeRoutesRequest'] = {
  origin: COLOMBO,
  destination: ELLA,
  travel_mode: 'DRIVE',
  departure_time: 'now',
  optimize_order: false,
  include_steps: false,
  language: 'en',
};
const compute = (changes: Partial<Schemas['ComputeRoutesRequest']> = {}) =>
  unwrap(api.POST('/v1/routes/compute', { body: { ...ROUTE, ...changes } }));

test('a direct route has one leg', async () => {
  const { routes } = await compute();
  expect(routes).toHaveLength(1);
  const [leg] = routes[0]?.legs ?? [];
  expect(routes[0]).toMatchObject({ distance_m: leg?.distance_m, duration_s: leg?.duration_s });
});

test('arrival times include the time at each stop', async () => {
  const stops = [
    { lat: 6.97, lng: 80.783, dwell_minutes: 60 },
    { ...KANDY, dwell_minutes: 0 },
  ];
  const { routes } = await compute({ stops, optimize_order: true });
  expect(routes).toHaveLength(1);
  const [first, second, third] = routes[0]?.legs ?? [];
  expect(routes[0]?.stop_order).toEqual([1, 0]);
  const gap = Date.parse(third?.eta ?? '') - Date.parse(second?.eta ?? '');
  expect(gap).toBe(((third?.duration_s ?? 0) + 3600) * 1000);
  expect(Date.parse(first?.eta ?? '')).toBeLessThan(Date.parse(second?.eta ?? ''));
});

test('a trip can be created once, changed, routed and deleted', async () => {
  const body: Schemas['TripCreate'] = {
    title: 'Hill country',
    travel_mode: 'DRIVE',
    is_public: false,
    stops: [{ label: 'Kandy', ...KANDY, dwell_minutes: 30 }],
  };
  const create = () =>
    unwrap(api.POST('/v1/trips', { body, params: { header: { 'idempotency-key': 'key-1' } } }));
  const trip = await create();
  expect((await create()).id).toBe(trip.id);
  expect(trip.stops[0]).toMatchObject({ ...KANDY, label: 'Kandy', place_name: null });

  const path = { trip_id: trip.id };
  const route = () => unwrap(api.POST('/v1/trips/{trip_id}/route', { params: { path } }));
  await expect(route()).rejects.toMatchObject({ status: 409, type: 'trip_not_routable' });

  const stops = [
    { label: 'Kandy', ...KANDY, dwell_minutes: 30 },
    { place_id: '00000000-0000-4000-8000-000000000002', dwell_minutes: 0 },
  ];
  const changed = await unwrap(
    api.PUT('/v1/trips/{trip_id}/stops', { params: { path }, body: { stops } }),
  );
  expect(changed.stops[1]).toMatchObject({ place_name: 'Ella Rock', lat: 6.857 });
  expect((await route()).routes).toHaveLength(1);

  await unwrap(api.PATCH('/v1/trips/{trip_id}', { params: { path }, body: { title: 'Tea' } }));
  const list = await unwrap(api.GET('/v1/trips'));
  expect(list.trips.map((item) => item.title)).toEqual(['Tea']);

  await unwrap(api.DELETE('/v1/trips/{trip_id}', { params: { path } }));
  await expect(unwrap(api.GET('/v1/trips/{trip_id}', { params: { path } }))).rejects.toMatchObject({
    status: 404,
  });
});

test('the number of places in a guide pack is right', async () => {
  const { regions } = await unwrap(api.GET('/v1/offline/regions'));
  for (const region of regions) {
    const params = { path: { region_id: region.id } };
    const pack = await unwrap(api.GET('/v1/offline/regions/{region_id}/bundle', { params }));
    expect(pack.places).toHaveLength(region.places_count);
  }
});

test('guests are refused where the API refuses them', async () => {
  setTokenSource(async () => null);
  await expect(unwrap(api.GET('/v1/offline/regions'))).rejects.toMatchObject({ status: 401 });
  await expect(nearby()).resolves.not.toHaveLength(0);
});
