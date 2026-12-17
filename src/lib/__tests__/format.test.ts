/**
 * @file format.test.ts
 * @description Distances and times in words.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module lib/__tests__/format
 */
import { formatDistance, formatDuration } from '@/lib/format';
import { i18n } from '@/lib/i18n';

test.each([
  [42, '40 m'],
  [994, '990 m'],
  [996, '1 km'],
  [4240, '4.2 km'],
  [9940, '9.9 km'],
  [9960, '10 km'],
  [94_300, '94 km'],
])('%s metres are %s', (metres, text) => {
  expect(formatDistance(metres, i18n.t)).toBe(text);
});

test.each([
  [5, '1 min'],
  [2100, '35 min'],
  [3590, '1 h'],
  [4800, '1 h 20 min'],
])('%s seconds are %s', (seconds, text) => {
  expect(formatDuration(seconds, i18n.t)).toBe(text);
});
