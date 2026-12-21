/**
 * @file routes.ts
 * @description Invented routes for mock mode, with the shape and rules of the real ones.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-21
 * @module lib/api/mock/routes
 */
import { distanceBetween, type Position } from '@/lib/geo';

import type { Schemas } from '../client';

const SPEED_MPS = 11;
/** Roads are longer than a straight line. */
const DETOUR = 1.3;

/** Visits the nearest open stop next. Good enough to show what "best order" does. */
function nearestFirst(origin: Position, stops: Position[]) {
  const open = stops.map((_, index) => index);
  const order: number[] = [];
  let from = origin;
  while (open.length > 0) {
    const distance = (index: number) => distanceBetween(from, stops[index] ?? from);
    const next = open.reduce((best, index) => (distance(index) < distance(best) ? index : best));
    open.splice(open.indexOf(next), 1);
    order.push(next);
    from = stops[next] ?? from;
  }
  return order;
}

/** Answers like `POST /v1/routes/compute`, but without a line, which the app never reads. */
export function computeRoutes(
  request: Schemas['ComputeRoutesRequest'],
): Schemas['ComputeRoutesResponse'] {
  const stops = request.stops ?? [];
  const order = request.optimize_order
    ? nearestFirst(request.origin, stops)
    : stops.map((_, index) => index);
  const ordered = order.flatMap((index) => stops[index] ?? []);
  const points = [request.origin, ...ordered, request.destination];
  const start = request.departure_time === 'now' ? new Date() : new Date(request.departure_time);

  let clock = start.getTime();
  const legs = points.slice(1).map((to, index) => {
    const distance = Math.round(distanceBetween(points[index] ?? to, to) * DETOUR);
    const duration = Math.round(distance / SPEED_MPS);
    clock += duration * 1000;
    const eta = new Date(clock).toISOString();
    clock += (ordered[index]?.dwell_minutes ?? 0) * 60_000;
    return { distance_m: distance, duration_s: duration, eta, steps: null };
  });
  const sum = (key: 'distance_m' | 'duration_s') =>
    legs.reduce((total, leg) => total + leg[key], 0);
  return {
    routes: [
      {
        distance_m: sum('distance_m'),
        duration_s: sum('duration_s'),
        polyline: '',
        legs,
        stop_order: order,
      },
    ],
    provider: 'mock',
    departure_time: start.toISOString(),
    cached: false,
    computed_at: new Date().toISOString(),
  };
}
