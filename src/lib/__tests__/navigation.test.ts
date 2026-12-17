/**
 * @file navigation.test.ts
 * @description Links to Google Maps and Waze.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module lib/__tests__/navigation
 */
import { googleMapsUrl, wazeUrl } from '@/lib/navigation';

const stop = (lat: number, lng: number, googlePlaceId: string | null = null) => ({
  position: { lat, lng },
  googlePlaceId,
});
const parametersOf = (url: string) => Object.fromEntries(new URL(url).searchParams);

test('a single stop starts where the user is', () => {
  expect(parametersOf(googleMapsUrl([stop(7.29, 80.63, 'kandy')]))).toEqual({
    api: '1',
    travelmode: 'driving',
    destination: '7.29,80.63',
    destination_place_id: 'kandy',
  });
});

test('a trip has its stops as waypoints', () => {
  const url = googleMapsUrl(
    [stop(1, 2, 'a'), stop(3, 4, 'b'), stop(5, 6, 'c'), stop(7, 8)],
    'WALK',
  );
  expect(parametersOf(url)).toEqual({
    api: '1',
    travelmode: 'walking',
    origin: '1,2',
    origin_place_id: 'a',
    waypoints: '3,4|5,6',
    waypoint_place_ids: 'b|c',
    destination: '7,8',
  });
});

test('place IDs of waypoints are left out if one is missing', () => {
  const url = googleMapsUrl([stop(1, 2), stop(3, 4, 'b'), stop(5, 6), stop(7, 8)]);
  expect(parametersOf(url)).not.toHaveProperty('waypoint_place_ids');
});

test('Waze gets the destination', () => {
  expect(wazeUrl(stop(7.29, 80.63))).toBe('https://waze.com/ul?ll=7.29%2C80.63&navigate=yes');
});
