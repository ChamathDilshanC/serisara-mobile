/**
 * @file savedPlaces.test.ts
 * @description Saved places on the device and in the account.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module features/favorites/__tests__/savedPlaces
 */
import { api, ApiError } from '@/lib/api';
import { countPending, pushOutbox } from '@/lib/offline';
import { startSession } from '@/stores/session';
import { resetDevice, signInForTest, TEST_USER } from '@/testing';

import { readFavorites, writeFavorite } from '../remote';
import { favoriteHandler, listSavedPlaces, pullSavedPlaces, togglePlace } from '../savedPlaces';

const place = (number: number) => `00000000-0000-4000-8000-${String(number).padStart(12, '0')}`;
const none = { send: async () => undefined };
const push = () =>
  pushOutbox(TEST_USER, {
    favorite: favoriteHandler,
    'trip.create': none,
    'trip.update': none,
    'trip.delete': none,
  });
const ids = async () => (await listSavedPlaces(TEST_USER)).map(({ id }) => id);

let stop: () => void;
beforeEach(async () => {
  await resetDevice();
  await signInForTest();
  stop = startSession(() => undefined);
  await Promise.resolve();
  for (const id of await readFavorites(TEST_USER)) await writeFavorite(TEST_USER, id, false);
});
afterEach(() => {
  stop();
  jest.restoreAllMocks();
});

test('quick taps end in the right state, here and in the account', async () => {
  await Promise.all([1, 1, 1, 2, 2].map((number) => togglePlace(TEST_USER, place(number))));
  expect(await ids()).toEqual([place(1)]);
  expect(await countPending(TEST_USER)).toBe(5);
  await push();
  expect(await readFavorites(TEST_USER)).toEqual([place(1)]);
});

test('places saved elsewhere arrive with a copy for the time without a connection', async () => {
  await writeFavorite(TEST_USER, place(1), true);
  await pullSavedPlaces(TEST_USER);
  expect(await listSavedPlaces(TEST_USER)).toMatchObject([
    { id: place(1), place: { name: 'Diyaluma Falls' } },
  ]);
  const get = jest.spyOn(api, 'GET');
  await pullSavedPlaces(TEST_USER);
  // The copy is fresh, so it is not read again.
  expect(get).not.toHaveBeenCalled();

  await writeFavorite(TEST_USER, place(1), false);
  await pullSavedPlaces(TEST_USER);
  expect(await ids()).toEqual([]);
});

test('a change that still waits is not undone by the list of the account', async () => {
  await writeFavorite(TEST_USER, place(1), true);
  await pullSavedPlaces(TEST_USER);
  await togglePlace(TEST_USER, place(1));
  await togglePlace(TEST_USER, place(2));
  await pullSavedPlaces(TEST_USER);
  expect(await ids()).toEqual([place(2)]);
});

test('a place that is no longer published stays in the list without a copy', async () => {
  await writeFavorite(TEST_USER, place(999), true);
  await pullSavedPlaces(TEST_USER);
  expect(await listSavedPlaces(TEST_USER)).toEqual([{ id: place(999), place: null }]);
});

test('a lost connection while copying is reported, so that the sync tries again', async () => {
  await writeFavorite(TEST_USER, place(1), true);
  jest
    .spyOn(api, 'GET')
    .mockRejectedValue(new ApiError({ type: 'network', status: 0, detail: 'off' }));
  await expect(pullSavedPlaces(TEST_USER)).rejects.toThrow('off');
});
