/**
 * @file tripDraft.test.ts
 * @description Stops of the planned trip.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module stores/__tests__/tripDraft
 */
import { MAX_STOPS, useTripDraft } from '@/stores/tripDraft';

const stop = {
  name: 'Ella Rock',
  position: { lat: 6.857, lng: 81.047 },
  placeId: 'p1',
  googlePlaceId: null,
};

beforeEach(() => useTripDraft.setState({ stops: [] }));

test('adds stops up to the maximum, each with its own key', () => {
  const { addStop } = useTripDraft.getState();
  for (let index = 0; index < MAX_STOPS + 2; index += 1) addStop(stop);
  const { stops } = useTripDraft.getState();
  expect(stops).toHaveLength(MAX_STOPS);
  expect(new Set(stops.map(({ key }) => key)).size).toBe(MAX_STOPS);
  expect(stops[0]).toMatchObject({ ...stop, dwellMinutes: 0 });
});
