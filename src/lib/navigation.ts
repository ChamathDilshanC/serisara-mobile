/**
 * @file navigation.ts
 * @description Links that hand a route or a destination over to Google Maps or Waze.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module lib/navigation
 */
import type { Schemas } from './api';
import type { Position } from './geo';

export interface LinkStop {
  position: Position;
  googlePlaceId: string | null;
}

const GOOGLE_MODES = {
  DRIVE: 'driving',
  TWO_WHEELER: 'two-wheeler',
  BICYCLE: 'bicycling',
  WALK: 'walking',
} satisfies Record<Schemas['TravelMode'], string>;

/** Google Maps ignores more than this. A trip has at most eight stops in between. */
const MAX_WAYPOINTS = 9;

const coordinates = ({ position: { lat, lng } }: LinkStop) => `${lat},${lng}`;

/**
 * Opens the app if it is installed, the website otherwise. Place IDs make the targets exact.
 *
 * @param stops - In order. A single one is a destination from where the user is now.
 */
export function googleMapsUrl(stops: LinkStop[], mode: Schemas['TravelMode'] = 'DRIVE') {
  const query = new URLSearchParams({ api: '1', travelmode: GOOGLE_MODES[mode] });
  const destination = stops.at(-1);
  const origin = stops.length > 1 ? stops[0] : undefined;
  const between = stops.slice(1, -1).slice(0, MAX_WAYPOINTS);
  if (origin) {
    query.set('origin', coordinates(origin));
    if (origin.googlePlaceId) query.set('origin_place_id', origin.googlePlaceId);
  }
  if (destination) {
    query.set('destination', coordinates(destination));
    if (destination.googlePlaceId) query.set('destination_place_id', destination.googlePlaceId);
  }
  if (between.length > 0) {
    query.set('waypoints', between.map(coordinates).join('|'));
    // The list of IDs only counts if it has one for every waypoint.
    if (between.every((stop) => stop.googlePlaceId)) {
      query.set('waypoint_place_ids', between.map((stop) => stop.googlePlaceId).join('|'));
    }
  }
  return `https://www.google.com/maps/dir/?${query.toString()}`;
}

/** Waze knows one destination only and starts where the user is. */
export function wazeUrl(destination: LinkStop) {
  const query = new URLSearchParams({ ll: coordinates(destination), navigate: 'yes' });
  return `https://waze.com/ul?${query.toString()}`;
}
