/**
 * @file road.ts
 * @description The road in the picture of planning a trip, as points along it, so that a car can
 *   drive it with the native animation driver.
 * @author ChamathDilshanC
 * @created 2026-12-22
 * @lastModified 2026-12-22
 * @module features/onboarding/road
 */

export interface Point {
  x: number;
  y: number;
}

/** The same road as {@link ROAD_PATH}, piece by piece, in the units of the picture. */
interface Piece {
  length: number;
  at: (share: number) => Point;
}

const line = (from: Point, to: Point): Piece => ({
  length: Math.hypot(to.x - from.x, to.y - from.y),
  at: (share) => ({ x: from.x + (to.x - from.x) * share, y: from.y + (to.y - from.y) * share }),
});

/** A half circle from the top to the bottom of its centre, bulging left or right. */
const halfCircle = (centre: Point, radius: number, side: 'left' | 'right'): Piece => ({
  length: Math.PI * radius,
  at: (share) => {
    const angle = -Math.PI / 2 + (side === 'right' ? 1 : -1) * Math.PI * share;
    return { x: centre.x + radius * Math.cos(angle), y: centre.y + radius * Math.sin(angle) };
  },
});

/** For the SVG that draws the road. */
export const ROAD_PATH = 'M118 60H90A50 50 0 0 0 90 160H230A30 30 0 0 1 230 220H70';

/** The stops on the road: start, second stop, end. */
export const ROAD_STOPS = [
  { x: 118, y: 60 },
  { x: 230, y: 160 },
  { x: 70, y: 220 },
] as const satisfies readonly Point[];

const PIECES: Piece[] = [
  line({ x: 118, y: 60 }, { x: 90, y: 60 }),
  halfCircle({ x: 90, y: 110 }, 50, 'left'),
  line({ x: 90, y: 160 }, { x: 230, y: 160 }),
  halfCircle({ x: 230, y: 190 }, 30, 'right'),
  line({ x: 230, y: 220 }, { x: 70, y: 220 }),
];

const LENGTH = PIECES.reduce((sum, piece) => sum + piece.length, 0);

/** The point at a share of the whole road, 0 at the start and 1 at the end. */
export function pointOnRoad(share: number): Point {
  let rest = Math.min(Math.max(share, 0), 1) * LENGTH;
  for (const piece of PIECES) {
    if (rest <= piece.length) return piece.at(rest / piece.length);
    rest -= piece.length;
  }
  return { ...ROAD_STOPS[2] };
}

/**
 * Evenly spaced points along the road, for `interpolate`.
 *
 * @param count - At least 2. More points follow the curves more closely.
 */
export function pointsOnRoad(count: number): { shares: number[]; points: Point[] } {
  const shares = Array.from({ length: count }, (_, index) => index / (count - 1));
  return { shares, points: shares.map(pointOnRoad) };
}
