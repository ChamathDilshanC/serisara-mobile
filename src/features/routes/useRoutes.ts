/**
 * @file useRoutes.ts
 * @description Computes routes through the API. Always fresh, and forgotten when the screen
 *   closes.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-21
 * @module features/routes/useRoutes
 */
import { useQuery } from '@tanstack/react-query';

import { track } from '@/lib/analytics';
import { api, unwrap, type Schemas } from '@/lib/api';
import type { RouteRequest } from '@/stores/routeRequest';
import { MIN_STOPS_FOR_ORDER } from '@/stores/tripDraft';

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
    departure_time: 'now',
    // Times are estimates. Google Maps, which the route is handed over to, knows the traffic now.
    traffic: false,
    alternatives: false,
    optimize_order: request.isBestOrder && request.stops.length >= MIN_STOPS_FOR_ORDER,
    include_steps: false,
    language: 'en',
  };
}

export function useRoutes(request: RouteRequest | null) {
  const body = toBody(request);
  return useQuery({
    queryKey: ['routes', body],
    queryFn: async ({ signal }) => {
      if (!body) throw new Error('A route needs two stops.');
      const answer = await unwrap(api.POST('/v1/routes/compute', { body, signal }));
      track('route_computed', {
        stops: (body.stops?.length ?? 0) + 2,
        travel_mode: body.travel_mode,
      });
      return answer;
    },
    enabled: body !== null,
    // Content from Google: not kept after the screen closes, and requested again next time.
    gcTime: 0,
    // Every request costs money, so only the user refreshes a route that is on the screen.
    staleTime: Infinity,
  });
}
