/**
 * @file geo.test.ts
 * @description Distances and polylines.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module lib/__tests__/geo
 */
import { decodePolyline, distanceBetween } from '@/lib/geo';

test('measures the distance between Colombo and Kandy', () => {
  const metres = distanceBetween({ lat: 6.9271, lng: 79.8612 }, { lat: 7.2906, lng: 80.6337 });
  expect(Math.round(metres / 1000)).toBe(94);
});

test("decodes the example from Google's description of the format", () => {
  expect(decodePolyline('_p~iF~ps|U_ulLnnqC_mqNvxq`@')).toEqual([
    { lat: 38.5, lng: -120.2 },
    { lat: 40.7, lng: -120.95 },
    { lat: 43.252, lng: -126.453 },
  ]);
});

test('empty and damaged text does not hang', () => {
  expect(decodePolyline('')).toEqual([]);
  expect(decodePolyline('_p~iF')).toEqual([]);
});
