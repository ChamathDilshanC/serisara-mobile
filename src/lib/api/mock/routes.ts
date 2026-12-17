/**
 * @file routes.ts
 * @description Invented routes for mock mode, with the shape and rules of the real ones.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module lib/api/mock/routes
 */
import { distanceBetween, type Position } from '@/lib/geo';

import type { Schemas } from '../client';

type Route = Schemas['Route'];

const POINTS_PER_LEG = 24;
const FREE_SPEED_MPS = 11;

/** Variants of a trip: how far the road swings out, and how much traffic slows it down. */
const VARIANTS = [
  { label: 'fastest', bend: 0.08, speed: 1, delay: 0.22 },
  { label: 'shortcut', bend: -0.02, speed: 0.78, delay: 0.1 },
  { label: 'less_traffic', bend: -0.16, speed: 0.95, delay: 0.04 },
] as const;

function encode(points: Position[]) {
  let previous = [0, 0];
  return points
    .flatMap(({ lat, lng }) => {
      const now = [Math.round(lat * 1e5), Math.round(lng * 1e5)];
      const change = now.map((value, index) => value - (previous[index] ?? 0));
      previous = now;
      return change;
    })
    .map((value) => {
      let rest = value < 0 ? ~(value << 1) : value << 1;
      let text = '';
      while (rest >= 32) {
        text += String.fromCharCode((32 | (rest & 31)) + 63);
        rest >>= 5;
      }
      return text + String.fromCharCode(rest + 63);
    })
    .join('');
}

/** A curved line from a to b. The small wave makes it look like a road. */
function road(a: Position, b: Position, bend: number): Position[] {
  return Array.from({ length: POINTS_PER_LEG + 1 }, (_, index) => {
    const t = index / POINTS_PER_LEG;
    const off = Math.sin(Math.PI * t) * bend + Math.sin(Math.PI * 6 * t) * 0.015;
    return {
      lat: a.lat + (b.lat - a.lat) * t + (b.lng - a.lng) * off,
      lng: a.lng + (b.lng - a.lng) * t - (b.lat - a.lat) * off,
    };
  });
}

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

/** Answers like `POST /v1/routes/compute`. Alternatives exist only without stops in between. */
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
  const hasTraffic = request.traffic && ['DRIVE', 'TWO_WHEELER'].includes(request.travel_mode);
  const variants = request.alternatives && stops.length === 0 ? VARIANTS : VARIANTS.slice(0, 1);

  const routes = variants.map((variant, number): Route => {
    const line: Position[] = [];
    let clock = start.getTime();
    const legs = points.slice(1).map((to, index) => {
      const part = road(points[index] ?? to, to, variant.bend);
      line.push(...(index === 0 ? part : part.slice(1)));
      const distance = part.reduce(
        (sum, point, at) => sum + distanceBetween(part[at - 1] ?? point, point),
        0,
      );
      const free = Math.round(distance / (FREE_SPEED_MPS * variant.speed));
      const duration = hasTraffic ? Math.round(free * (1 + variant.delay)) : free;
      clock += duration * 1000;
      const eta = new Date(clock).toISOString();
      clock += (ordered[index]?.dwell_minutes ?? 0) * 60_000;
      return {
        distance_m: Math.round(distance),
        duration_s: duration,
        static_duration_s: free,
        eta,
        steps: null,
      };
    });
    const sum = (key: 'distance_m' | 'duration_s' | 'static_duration_s') =>
      legs.reduce((total, leg) => total + leg[key], 0);
    const last = line.length - 1;
    const slow = Math.round(last * 0.4);
    const jam = Math.round(last * 0.55);
    return {
      id: `r${number}`,
      label: variant.label,
      distance_m: sum('distance_m'),
      duration_s: sum('duration_s'),
      static_duration_s: sum('static_duration_s'),
      traffic_delay_s: sum('duration_s') - sum('static_duration_s'),
      polyline: encode(line),
      traffic_segments: !hasTraffic
        ? []
        : variant.delay < 0.05
          ? [{ start: 0, end: last, speed: 'NORMAL' }]
          : [
              { start: 0, end: slow, speed: 'NORMAL' },
              { start: slow, end: jam, speed: 'SLOW' },
              { start: jam, end: jam + 3, speed: 'TRAFFIC_JAM' },
              { start: jam + 3, end: last, speed: 'NORMAL' },
            ],
      legs,
      stop_order: order,
    };
  });
  return {
    routes,
    provider: 'mock',
    traffic_included: hasTraffic,
    departure_time: start.toISOString(),
    cached: false,
    computed_at: new Date().toISOString(),
  };
}
