/**
 * @file navigation.test.ts
 * @description Links to Google Maps and Waze.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-21
 * @module lib/__tests__/navigation
 */
import { googleMapsUrl, googleNavigationUrl, partsOf, wazeUrl } from '@/lib/navigation';

const stop = (lat: number, lng: number) => ({ position: { lat, lng } });
const trip = (count: number) => Array.from({ length: count }, (_, index) => stop(index + 1, 80));
const parametersOf = (url: string) => Object.fromEntries(new URL(url).searchParams);

test('a single stop starts where the user is', () => {
  expect(parametersOf(googleMapsUrl([stop(7.29, 80.63)]))).toEqual({
    api: '1',
    travelmode: 'driving',
    destination: '7.29,80.63',
  });
});

test('a trip has its stops as waypoints', () => {
  const url = googleMapsUrl([stop(1, 2), stop(3, 4), stop(5, 6), stop(7, 8)], 'WALK');
  expect(url).toMatch(/^https:\/\/www\.google\.com\/maps\/dir\/\?api=1&/);
  expect(parametersOf(url)).toEqual({
    api: '1',
    travelmode: 'walking',
    origin: '1,2',
    waypoints: '3,4|5,6',
    destination: '7,8',
  });
});

test('a trip from the position of the user has no origin', () => {
  const here = { ...stop(1, 2), isUserPosition: true };
  expect(parametersOf(googleMapsUrl([here, stop(3, 4), stop(5, 6)], 'TWO_WHEELER'))).toEqual({
    api: '1',
    travelmode: 'two-wheeler',
    waypoints: '3,4',
    destination: '5,6',
  });
});

test('a place ID never gets into a link', () => {
  const found = { ...stop(1, 2), googlePlaceId: 'secret-id', placeId: 'own-id' };
  const links = [
    googleMapsUrl([found, found, found]),
    googleNavigationUrl(found),
    wazeUrl(found),
  ].join();
  expect(links).not.toMatch(/-id|place_id/);
});

test('the longest trip fits into one link', () => {
  const precise = Array.from({ length: 10 }, () => stop(7.123456789012345, 80.12345678901234));
  const url = googleMapsUrl(precise, 'TWO_WHEELER');
  expect(url.length).toBeLessThanOrEqual(2048);
  expect(parametersOf(url).waypoints?.split('|')).toHaveLength(8);
});

test('navigation starts at once, to one stop and without an origin', () => {
  expect(parametersOf(googleNavigationUrl(stop(7.29, 80.63), 'BICYCLE'))).toEqual({
    api: '1',
    travelmode: 'bicycling',
    destination: '7.29,80.63',
    dir_action: 'navigate',
  });
});

test.each([
  [0, []],
  [2, []],
  [5, []],
  [6, ['1-5', '5-6']],
  [9, ['1-5', '5-9']],
  [10, ['1-5', '5-9', '9-10']],
])('a trip with %s stops is cut into %j', (count, expected) => {
  const stops = trip(count);
  const parts = partsOf(stops);
  expect(parts.map(({ from, to }) => `${from}-${to}`)).toEqual(expected);
  for (const part of parts) expect(part.stops).toEqual(stops.slice(part.from - 1, part.to));
});

test('Waze gets the destination', () => {
  expect(wazeUrl(stop(7.29, 80.63))).toBe('https://waze.com/ul?ll=7.29%2C80.63&navigate=yes');
});
