/**
 * @file navigation.test.ts
 * @description Links to Google Maps and Waze.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-21
 * @module lib/__tests__/navigation
 */
import { Platform } from 'react-native';

import { googleMapsAreaLinks, googleMapsLinks, partsOf, wazeLinks } from '@/lib/navigation';

const stop = (lat: number, lng: number) => ({ position: { lat, lng } });
const trip = (count: number) => Array.from({ length: count }, (_, index) => stop(index + 1, 80));
const parametersOf = (url = '') => Object.fromEntries(new URL(url).searchParams);

afterEach(() => jest.restoreAllMocks());

test('a single stop starts where the user is, as a preview with other routes', () => {
  // `dir_action=navigate` would start at once and leave no choice.
  expect(parametersOf(googleMapsLinks([stop(7.29, 80.63)])[0])).toEqual({
    api: '1',
    travelmode: 'driving',
    destination: '7.29,80.63',
  });
});

test('iOS gets the app of Google Maps, then the web link, then Apple Maps', () => {
  const [app, web, apple, ...others] = googleMapsLinks(
    [stop(1, 2), stop(3, 4), stop(5, 6), stop(7, 8)],
    'WALK',
  );
  expect(app).toMatch(/^comgooglemapsurl:\/\/www\.google\.com\/maps\/dir\/\?api=1&/);
  expect(web).toBe(app?.replace('comgooglemapsurl', 'https'));
  expect(parametersOf(web)).toEqual({
    api: '1',
    travelmode: 'walking',
    origin: '1,2',
    waypoints: '3,4|5,6',
    destination: '7,8',
  });
  expect(apple).toBe(
    'https://maps.apple.com/directions?mode=walking&source=1%2C2&waypoint=3%2C4&waypoint=5%2C6&destination=7%2C8',
  );
  expect(others).toEqual([]);
});

test('Android gets the web link, which opens the app by itself', () => {
  jest.replaceProperty(Platform, 'OS', 'android');
  expect(googleMapsLinks([stop(1, 2)])).toEqual([
    'https://www.google.com/maps/dir/?api=1&travelmode=driving&destination=1%2C2',
  ]);
  expect(wazeLinks(stop(1, 2))).toEqual(['https://waze.com/ul?ll=1%2C2&navigate=yes']);
});

test('a trip from the position of the user has no origin', () => {
  const here = { ...stop(1, 2), isUserPosition: true };
  const [app, , apple] = googleMapsLinks([here, stop(3, 4), stop(5, 6)], 'TWO_WHEELER');
  expect(parametersOf(app)).toEqual({
    api: '1',
    travelmode: 'two-wheeler',
    waypoints: '3,4',
    destination: '5,6',
  });
  expect(parametersOf(apple)).toEqual({ mode: 'driving', waypoint: '3,4', destination: '5,6' });
});

test('a place ID never gets into a link', () => {
  const found = { ...stop(1, 2), googlePlaceId: 'secret-id', placeId: 'own-id' };
  const links = [...googleMapsLinks([found, found, found]), ...wazeLinks(found)].join();
  expect(links).not.toMatch(/-id|place_id/);
});

test('the longest trip fits into one link', () => {
  const precise = Array.from({ length: 10 }, () => stop(7.123456789012345, 80.12345678901234));
  const links = googleMapsLinks(precise, 'TWO_WHEELER');
  for (const link of links) expect(link.length).toBeLessThanOrEqual(2048);
  expect(parametersOf(links[0]).waypoints?.split('|')).toHaveLength(8);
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
  expect(wazeLinks(stop(7.29, 80.63))).toEqual([
    'waze://?ll=7.29%2C80.63&navigate=yes',
    'https://waze.com/ul?ll=7.29%2C80.63&navigate=yes',
  ]);
});

test('an area is a map around its position, wider for a larger distance', () => {
  const [app, web, apple] = googleMapsAreaLinks({ lat: 6.87, lng: 81.05 }, 10);
  expect(app).toBe(web?.replace('https', 'comgooglemapsurl'));
  expect(web).toMatch(/^https:\/\/www\.google\.com\/maps\/@\?/);
  expect(parametersOf(web)).toEqual({
    api: '1',
    map_action: 'map',
    center: '6.87,81.05',
    zoom: '11',
  });
  expect(apple).toBe('https://maps.apple.com/?ll=6.87%2C81.05&z=11');

  jest.replaceProperty(Platform, 'OS', 'android');
  const [wide, ...others] = googleMapsAreaLinks({ lat: 6.87, lng: 81.05 }, 50);
  expect(parametersOf(wide)).toMatchObject({ zoom: '9' });
  expect(others).toEqual([]);
});
