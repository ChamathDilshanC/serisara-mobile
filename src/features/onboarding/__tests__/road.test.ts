/**
 * @file road.test.ts
 * @description The car follows the road of the picture exactly.
 * @author ChamathDilshanC
 * @created 2026-12-22
 * @lastModified 2026-12-22
 * @module features/onboarding/__tests__/road.test
 */
import { pointOnRoad, pointsOnRoad, ROAD_STOPS } from '../road';

const close = (point: { x: number; y: number }, x: number, y: number) => {
  expect(point.x).toBeCloseTo(x, 5);
  expect(point.y).toBeCloseTo(y, 5);
};

test('starts at the first stop and ends at the last', () => {
  close(pointOnRoad(0), ROAD_STOPS[0].x, ROAD_STOPS[0].y);
  close(pointOnRoad(1), ROAD_STOPS[2].x, ROAD_STOPS[2].y);
});

test('passes the second stop and both bends on the right side', () => {
  const { points } = pointsOnRoad(2001);
  const passes = (x: number, y: number) =>
    points.some((point) => Math.hypot(point.x - x, point.y - y) < 0.5);
  expect(passes(ROAD_STOPS[1].x, ROAD_STOPS[1].y)).toBe(true);
  // The left bend reaches x 40, the right bend x 260.
  expect(passes(40, 110)).toBe(true);
  expect(passes(260, 190)).toBe(true);
});

test('keeps shares outside 0 to 1 on the road', () => {
  close(pointOnRoad(-1), ROAD_STOPS[0].x, ROAD_STOPS[0].y);
  close(pointOnRoad(2), ROAD_STOPS[2].x, ROAD_STOPS[2].y);
});

test('spaces the points evenly from 0 to 1', () => {
  const { shares, points } = pointsOnRoad(5);
  expect(shares).toEqual([0, 0.25, 0.5, 0.75, 1]);
  expect(points).toHaveLength(5);
});
