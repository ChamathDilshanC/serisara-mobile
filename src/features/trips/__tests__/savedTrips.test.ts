/**
 * @file savedTrips.test.ts
 * @description Saved trips on the device and their way to the API.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-21
 * @module features/trips/__tests__/savedTrips
 */
import { api, ApiError } from '@/lib/api';
import { countPending, pushOutbox, transaction } from '@/lib/offline';
import { startSession } from '@/stores/session';
import { type DraftStop, toDraftStops } from '@/stores/tripDraft';
import { readDevice, resetDevice, signInToEmptyAccount, TEST_USER } from '@/testing';

import { deleteTrip, listTrips, pullTrips, saveTrip, tripHandlers } from '../savedTrips';

const favorite = { send: async () => undefined };
const push = () => pushOutbox(TEST_USER, { ...tripHandlers, favorite });
const serverTrips = async () => (await api.GET('/v1/trips')).data?.trips ?? [];

const ELLA: DraftStop[] = toDraftStops([
  {
    name: 'Ella Rock',
    position: { lat: 6.857, lng: 81.047 },
    placeId: '00000000-0000-4000-8000-000000000002',
    googlePlaceId: null,
  },
  {
    name: 'GOOGLE-NAME',
    position: { lat: 7.123456, lng: 80.654321 },
    placeId: null,
    googlePlaceId: 'mock-kandy',
    dwellMinutes: 30,
  },
  {
    name: 'My location',
    position: { lat: 6.9, lng: 79.9 },
    placeId: null,
    googlePlaceId: null,
  },
]);
const trip = (title = 'Hills', stops = ELLA) => ({ title, travelMode: 'DRIVE' as const, stops });

let stop: () => void;
beforeEach(async () => {
  await resetDevice();
  await signInToEmptyAccount();
  stop = startSession(() => undefined);
  await Promise.resolve();
});
afterEach(() => {
  stop();
  jest.restoreAllMocks();
});

test('no content from Google reaches the device, only the place ID', async () => {
  await saveTrip(TEST_USER, null, trip());
  const before = await readDevice();
  await push();
  await pullTrips(TEST_USER);
  for (const stored of [before, await readDevice()]) {
    expect(stored).not.toContain('GOOGLE-NAME');
    expect(stored).not.toContain('7.123456');
    expect(stored).not.toContain('80.654321');
    expect(stored).toContain('mock-kandy');
    expect(stored).toContain('My location');
  }
});

test('a saved position is not taken for the current one', async () => {
  const stops = [...ELLA]
    .reverse()
    .map((stop, index) => ({ ...stop, isUserPosition: index === 0 }));
  await saveTrip(TEST_USER, null, trip('Home', stops));
  const [saved] = await listTrips(TEST_USER);
  expect(saved?.stops[0]).toMatchObject({
    label: 'My location',
    position: { lat: 6.9, lng: 79.9 },
  });
  expect(await readDevice()).not.toContain('isUserPosition');
});

test('positions from Google that the server returns are not stored either', async () => {
  const created = await api.POST('/v1/trips', {
    body: {
      title: 'Elsewhere',
      travel_mode: 'DRIVE',
      is_public: false,
      stops: [{ google_place_id: 'mock-kandy', lat: 7.123456, lng: 80.6, dwell_minutes: 0 }],
    },
  });
  expect(created.data?.stops[0]?.lat).toBe(7.123456);
  await pullTrips(TEST_USER);
  expect(await listTrips(TEST_USER)).toMatchObject([
    { title: 'Elsewhere', stops: [{ position: null, googlePlaceId: 'mock-kandy' }] },
  ]);
  expect(await readDevice()).not.toContain('7.123456');
});

test('a trip is waiting until it is sent', async () => {
  await saveTrip(TEST_USER, null, trip());
  expect(await listTrips(TEST_USER)).toMatchObject([{ title: 'Hills', isPending: true }]);
  await push();
  expect(await listTrips(TEST_USER)).toMatchObject([{ isPending: false, isRefused: false }]);
  expect(await serverTrips()).toMatchObject([{ title: 'Hills', stop_count: 3 }]);
});

test('a lost answer does not create the trip twice', async () => {
  const post = api.POST as (...call: unknown[]) => Promise<unknown>;
  const spy = jest.spyOn(api, 'POST') as unknown as jest.SpyInstance<Promise<unknown>, unknown[]>;
  spy.mockImplementationOnce(async (...call) => {
    await post(...call);
    throw new ApiError({ type: 'network', status: 0, detail: 'lost' });
  });
  await saveTrip(TEST_USER, null, trip());
  expect(await push()).toBe(false);
  expect(await push()).toBe(true);
  expect(await serverTrips()).toHaveLength(1);
});

test('changes before and after the upload arrive in order', async () => {
  const id = await saveTrip(TEST_USER, null, trip('First'));
  await saveTrip(TEST_USER, id, trip('Second', ELLA.slice(0, 2)));
  await push();
  await saveTrip(TEST_USER, id, trip('Third', ELLA.slice(1)));
  await push();
  expect(await serverTrips()).toMatchObject([{ title: 'Third', stop_count: 2 }]);
  await pullTrips(TEST_USER);
  expect(await listTrips(TEST_USER)).toHaveLength(1);
});

test('a trip deleted before its upload does not stay on the server', async () => {
  const id = await saveTrip(TEST_USER, null, trip());
  await deleteTrip(TEST_USER, id);
  expect(await listTrips(TEST_USER)).toEqual([]);
  await push();
  expect(await serverTrips()).toEqual([]);
  expect(await readDevice()).not.toContain('Hills');
});

test('a refused trip stays on the device and can be saved again', async () => {
  jest
    .spyOn(api, 'POST')
    .mockRejectedValueOnce(new ApiError({ type: 'validation', status: 422, detail: 'No' }));
  const id = await saveTrip(TEST_USER, null, trip());
  await saveTrip(TEST_USER, id, trip('Later'));
  expect(await push()).toBe(true);
  expect(await listTrips(TEST_USER)).toMatchObject([{ title: 'Later', isRefused: true }]);
  await saveTrip(TEST_USER, id, trip('Again'));
  await push();
  expect(await serverTrips()).toMatchObject([{ title: 'Again' }]);
});

test('changes of other devices arrive, but never over a waiting change', async () => {
  const id = await saveTrip(TEST_USER, null, trip());
  await saveTrip(TEST_USER, null, trip('Other'));
  await push();
  const hills = (await serverTrips()).find(({ title }) => title === 'Hills');
  const other = (await serverTrips()).find(({ title }) => title === 'Other');
  const path = (tripId = '') => ({ params: { path: { trip_id: tripId } } });
  await api.PATCH('/v1/trips/{trip_id}', { ...path(hills?.id), body: { title: 'From a tablet' } });
  await api.DELETE('/v1/trips/{trip_id}', path(other?.id));

  await saveTrip(TEST_USER, id, trip('Mine'));
  await pullTrips(TEST_USER);
  expect(await listTrips(TEST_USER)).toMatchObject([{ title: 'Mine', isPending: true }]);

  await transaction((database) => database.runAsync('delete from outbox'));
  await pullTrips(TEST_USER);
  expect(await listTrips(TEST_USER)).toMatchObject([{ title: 'From a tablet' }]);
});

test('deleting a trip that is already gone, or changing it, ends quietly', async () => {
  const id = await saveTrip(TEST_USER, null, trip());
  await push();
  const [known] = await serverTrips();
  await api.DELETE('/v1/trips/{trip_id}', { params: { path: { trip_id: known?.id ?? '' } } });
  await saveTrip(TEST_USER, id, trip('Too late'));
  await deleteTrip(TEST_USER, id);
  expect(await push()).toBe(true);
  expect(await countPending(TEST_USER)).toBe(0);
  expect(await listTrips(TEST_USER)).toEqual([]);
});
