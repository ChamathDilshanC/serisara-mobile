/**
 * @file segments.ts
 * @description Cuts a route into pieces of one traffic colour.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module features/routes/segments
 */
import type { Position } from '@/lib/geo';
import { colors } from '@/theme/tokens';

import type { Route } from './useRoutes';

const COLORS = {
  NORMAL: colors['traffic-normal'],
  SLOW: colors['traffic-slow'],
  TRAFFIC_JAM: colors['traffic-jam'],
} satisfies Record<Route['traffic_segments'][number]['speed'], string>;

export interface ColoredLine {
  key: string;
  color: string;
  points: Position[];
}

/**
 * The pieces of the line with their colours. Neighbours share a point, so no gap is visible.
 * Parts without traffic information, and routes without any, are dark.
 */
export function colorLine(points: Position[], segments: Route['traffic_segments']): ColoredLine[] {
  const last = points.length - 1;
  const lines: ColoredLine[] = [];
  const add = (start: number, end: number, color: string) => {
    if (end > start) {
      lines.push({ key: `${start}-${end}`, color, points: points.slice(start, end + 1) });
    }
  };
  let at = 0;
  for (const { start, end, speed } of [...segments].sort((a, b) => a.start - b.start)) {
    const from = Math.max(at, start);
    const to = Math.min(last, end);
    add(at, Math.min(from, last), colors.ink);
    add(from, to, COLORS[speed]);
    at = Math.max(at, to);
  }
  add(at, last, colors.ink);
  return lines;
}
