/**
 * @file tripDraft.test.ts
 * @description Stops of the planned trip.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module stores/__tests__/tripDraft
 */
import { MAX_STOPS, nameOf, useTripDraft } from '@/stores/tripDraft';

const stop = (name: string) => ({
  name,
  position: { lat: 6.857, lng: 81.047 },
  placeId: name,
  googlePlaceId: null,
});
const draft = () => useTripDraft.getState();
const names = () =>
  draft()
    .stops.map(({ name }) => name)
    .join('');

beforeEach(() => {
  draft().clear();
  for (const name of 'abcd') draft().addStop(stop(name));
});

test('adds stops up to the maximum, each with its own key', () => {
  for (let index = 0; index < MAX_STOPS; index += 1) draft().addStop(stop('x'));
  expect(draft().stops).toHaveLength(MAX_STOPS);
  expect(new Set(draft().stops.map(({ key }) => key)).size).toBe(MAX_STOPS);
  expect(draft().stops[0]).toMatchObject({ ...stop('a'), label: null, dwellMinutes: 0 });
});

test('a stop can be added at the start', () => {
  draft().addStop(stop('z'), 'start');
  expect(names()).toBe('zabcd');
});

test.each([
  [0, 2, 'bcad'],
  [3, 0, 'dabc'],
  [1, 1, 'abcd'],
  [0, -1, 'abcd'],
  [3, 4, 'abcd'],
  [9, 0, 'abcd'],
])('moving %s to %s gives %s', (from, to, expected) => {
  draft().moveStop(from, to);
  expect(names()).toBe(expected);
});

test('takes a new order only for the same stops', () => {
  const keys = draft().stops.map(({ key }) => key);
  draft().setOrder([...keys].reverse());
  expect(names()).toBe('dcba');
  draft().setOrder(keys.slice(1));
  draft().setOrder(['other', ...keys.slice(1)]);
  expect(names()).toBe('dcba');
});

test('changes and removes one stop', () => {
  const key = draft().stops[1]?.key ?? '';
  draft().changeStop(key, { label: 'Lunch', dwellMinutes: 60 });
  expect(draft().stops.map(nameOf)).toEqual(['a', 'Lunch', 'c', 'd']);
  draft().removeStop(key);
  expect(names()).toBe('acd');
});
