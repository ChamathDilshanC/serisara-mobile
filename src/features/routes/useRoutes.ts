/**
 * @file useRoutes.ts
 * @description Computes routes through the API, starting now, and forgets them when the
 *   screen closes.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-21
 * @module features/routes/useRoutes
 */
import { useQuery } from '@tanstack/react-query';

import { track } from '@/lib/analytics';
import { api, unwrap, type Schemas } from '@/lib/api';
import type { RouteRequest } from '@/stores/routeRequest';
import { isUpcoming, MIN_STOPS_FOR_ORDER } from '@/stores/tripDraft';

export type Route = Schemas['Route'];

/** Translates the stops into a request. Null if there are fewer than two. */
export function toBody(request: RouteRequest | null): Schemas['ComputeRoutesRequest'] | null {
  const [origin, ...rest] = request?.stops ?? [];
  const destination = rest.pop();
  if (!request || !origin || !destination) return null;
  return {
    origin: origin.position,
    destination: destination.position,
    stops: rest.map((stop) => ({ ...stop.position, dwell_minutes: stop.dwellMinutes })),
    travel_mode: request.travelMode,
    departure_time: isUpcoming(request.departAt) ? request.departAt : 'now',
    optimize_order: request.isBestOrder && request.stops.length >= MIN_STOPS_FOR_ORDER,
    include_steps: false,
    language: 'en',
  };
}

export function useRoutes(request: RouteRequest | null) {
  return useQuery({
    queryKey: ['routes', request],
    queryFn: async ({ signal }) => {
      // Made here, because the start time can pass while the route is on the screen.
      const body = toBody(request);
      if (!body) throw new Error('A route needs two stops.');
      const answer = await unwrap(api.POST('/v1/routes/compute', { body, signal }));
      track('route_computed', {
        stops: (body.stops?.length ?? 0) + 2,
        travel_mode: body.travel_mode,
      });
      return answer;
    },
    enabled: request !== null,
    // Arrival times count from now, so a route that is opened again is requested again.
    gcTime: 0,
    // Every request counts towards the daily limit, so only the user refreshes a route that is on the screen.
    staleTime: Infinity,
  });
}
