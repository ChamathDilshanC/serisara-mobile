/**
 * @file segments.test.ts
 * @description Colours of the line on the map.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module features/routes/__tests__/segments
 */
import { colorLine } from '../segments';

const points = Array.from({ length: 6 }, (_, index) => ({ lat: index, lng: index }));
const shape = (segments: Parameters<typeof colorLine>[1]) =>
  colorLine(points, segments).map(({ key, color }) => `${key} ${color}`);

test('a route without traffic is one dark line', () => {
  expect(shape([])).toEqual(['0-5 #2F2F2F']);
});

test('pieces meet, and gaps are dark', () => {
  expect(
    shape([
      { start: 3, end: 4, speed: 'TRAFFIC_JAM' },
      { start: 0, end: 2, speed: 'NORMAL' },
    ]),
  ).toEqual(['0-2 #1E8E5A', '2-3 #2F2F2F', '3-4 #C62828', '4-5 #2F2F2F']);
});

test('segments that overlap or run past the end are cut', () => {
  expect(
    shape([
      { start: 0, end: 3, speed: 'SLOW' },
      { start: 2, end: 9, speed: 'NORMAL' },
    ]),
  ).toEqual(['0-3 #B86E00', '3-5 #1E8E5A']);
});

test('no points, no line', () => {
  expect(colorLine([], [{ start: 0, end: 3, speed: 'SLOW' }])).toEqual([]);
});
