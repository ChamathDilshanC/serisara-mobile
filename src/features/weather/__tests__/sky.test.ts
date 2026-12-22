/**
 * @file sky.test.ts
 * @description The sky behind each kind of weather, by day and by night.
 * @author ChamathDilshanC
 * @created 2026-12-22
 * @lastModified 2026-12-22
 * @module features/weather/__tests__/sky
 */
import { skyOf } from '../sky';

test.each([
  ['clear', true, 'sunny'],
  ['mostly_clear', true, 'sunny'],
  ['partly_cloudy', true, 'sunny'],
  ['cloudy', true, 'cloudy'],
  ['fog', true, 'cloudy'],
  ['clear', false, 'night'],
  ['cloudy', false, 'night'],
  ['light_rain', true, 'rain'],
  ['heavy_rain', false, 'rain'],
  ['thunderstorm', true, 'rain'],
] as const)('%s, by day %s, has the %s sky', (condition, isDay, sky) => {
  expect(skyOf(condition, isDay)).toBe(sky);
});
