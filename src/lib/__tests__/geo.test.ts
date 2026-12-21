/**
 * @file geo.test.ts
 * @description Distances.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-21
 * @module lib/__tests__/geo
 */
import { distanceBetween } from '@/lib/geo';

test('measures the distance between Colombo and Kandy', () => {
  const metres = distanceBetween({ lat: 6.9271, lng: 79.8612 }, { lat: 7.2906, lng: 80.6337 });
  expect(Math.round(metres / 1000)).toBe(94);
});
