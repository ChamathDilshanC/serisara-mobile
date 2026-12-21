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

import { deleteTrip, listTrips, pullTrips, saveTrip, toNewStop, tripHandlers } from '../savedTrips';

const favorite = { send: async () => undefined };
const push = () => pushOutbox(TEST_USER, { ...tripHandlers, favorite });
const serverTrips = async () => (await api.GET('/v1/trips')).data?.trips ?? [];

const ELLA: DraftStop[] = toDraftStops([
  {
    name: 'Ella Rock',
    position: { lat: 6.857, lng: 81.047 },
    placeId: '00000000-0000-4000-8000-000000000002',
  },
  {
    name: 'Kandy',
    position: { lat: 7.291, lng: 80.636 },
    placeId: null,
    dwellMinutes: 30,
  },
  {
    name: 'My location',
    position: { lat: 6.9, lng: 79.9 },
    placeId: null,
  },
]);
const trip = (title = 'Hills', stops = ELLA, departAt: string | null = null) => ({
  title,
  travelMode: 'DRIVE' as const,
  departAt,
  stops,
});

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

test('a found place is saved with its name and position', async () => {
  await saveTrip(TEST_USER, null, trip());
  const expected = [
    { label: null, placeName: 'Ella Rock', placeId: ELLA[0]?.placeId },
    { label: 'Kandy', placeName: null, placeId: null, position: { lat: 7.291, lng: 80.636 } },
    { label: 'My location', position: { lat: 6.9, lng: 79.9 } },
  ];
  expect((await listTrips(TEST_USER))[0]?.stops).toMatchObject(expected);
  await push();
  await pullTrips(TEST_USER);
  const [pulled] = await listTrips(TEST_USER);
  expect(pulled?.stops).toMatchObject(expected);
  expect(pulled?.stops.map((stop) => toNewStop(stop).name)).toEqual(ELLA.map(({ name }) => name));
});

test('a name that is too long for the API is cut', async () => {
  const [, found] = ELLA;
  if (!found) throw new Error('No stop');
  await saveTrip(TEST_USER, null, trip('Long', [{ ...found, name: 'x'.repeat(300) }]));
  expect((await listTrips(TEST_USER))[0]?.stops[0]?.label).toHaveLength(200);
});

test('a stop without any name shows its position', () => {
  const position = { lat: 6.857, lng: 81.047 };
  const saved = { label: null, placeName: null, placeId: null, position, dwellMinutes: 0 };
  expect(toNewStop(saved).name).toBe('6.8570, 81.0470');
});

test('stops of a test version without a position are left out', async () => {
  const id = await saveTrip(TEST_USER, null, trip());
  const old = JSON.stringify([
    { label: null, placeId: null, placeName: null, googlePlaceId: 'x', position: null },
    { label: 'Home', placeId: null, placeName: null, position: { lat: 6.9, lng: 79.9 } },
  ]);
  await transaction((database) =>
    database.runAsync('update trips set stops = ? where id = ?', [old, id]),
  );
  expect((await listTrips(TEST_USER))[0]?.stops).toMatchObject([{ label: 'Home' }]);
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

test('a trip is waiting until it is sent', async () => {
  await saveTrip(TEST_USER, null, trip());
  expect(await listTrips(TEST_USER)).toMatchObject([{ title: 'Hills', isPending: true }]);
  await push();
  expect(await listTrips(TEST_USER)).toMatchObject([{ isPending: false, isRefused: false }]);
  expect(await serverTrips()).toMatchObject([{ title: 'Hills', stop_count: 3 }]);
});

test('the start time is saved, sent and taken away again', async () => {
  const start = '2026-12-24T02:30:00.000Z';
  const id = await saveTrip(TEST_USER, null, trip('Early', ELLA, start));
  expect(await listTrips(TEST_USER)).toMatchObject([{ departAt: start }]);
  await push();
  expect(await serverTrips()).toMatchObject([{ depart_at: start }]);

  const [saved] = await serverTrips();
  const later = '2026-12-25T02:30:00.000Z';
  await api.PATCH('/v1/trips/{trip_id}', {
    params: { path: { trip_id: saved?.id ?? '' } },
    body: { depart_at: later },
  });
  await pullTrips(TEST_USER);
  expect(await listTrips(TEST_USER)).toMatchObject([{ departAt: later }]);

  await saveTrip(TEST_USER, id, trip('Early'));
  await push();
  expect(await serverTrips()).toMatchObject([{ depart_at: null }]);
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
