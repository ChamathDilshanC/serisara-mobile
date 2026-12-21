/**
 * @file navigation.ts
 * @description Links that hand a route or a destination over to Google Maps or Waze. They carry
 *   coordinates only and need no key. Rules: https://developers.google.com/maps/documentation/urls
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-21
 * @module lib/navigation
 */
import type { Schemas } from './api';
import type { Position } from './geo';

export interface LinkStop {
  position: Position;
  /** True if the stop is where the user is now. */
  isUserPosition?: boolean;
}

export interface TripPart<Stop> {
  /** Numbers of the first and the last stop, counted from 1. */
  from: number;
  to: number;
  stops: Stop[];
}

const GOOGLE_MODES = {
  DRIVE: 'driving',
  TWO_WHEELER: 'two-wheeler',
  BICYCLE: 'bicycling',
  WALK: 'walking',
} satisfies Record<Schemas['TravelMode'], string>;

/** Browsers on phones keep only three stops in between. The app of Google Maps keeps nine. */
const MAX_WAYPOINTS_IN_BROWSERS = 3;

const coordinates = ({ position: { lat, lng } }: LinkStop) => `${lat},${lng}`;

const googleUrl = (mode: Schemas['TravelMode'], parameters: Record<string, string>) =>
  `https://www.google.com/maps/dir/?${new URLSearchParams({
    api: '1',
    travelmode: GOOGLE_MODES[mode],
    ...parameters,
  }).toString()}`;

/**
 * Shows the way through all stops. Opens the app if it is installed, the website otherwise.
 *
 * @param stops - In order, ten at most. A single one is a destination from where the user is now.
 */
export function googleMapsUrl(stops: LinkStop[], mode: Schemas['TravelMode'] = 'DRIVE') {
  const parameters: Record<string, string> = {};
  const [origin] = stops;
  const destination = stops.at(-1);
  const between = stops.slice(1, -1);
  // Without an origin, Google Maps starts at the current position, which is newer than ours.
  if (origin && stops.length > 1 && !origin.isUserPosition) {
    parameters.origin = coordinates(origin);
  }
  if (destination) parameters.destination = coordinates(destination);
  if (between.length > 0) parameters.waypoints = between.map(coordinates).join('|');
  return googleUrl(mode, parameters);
}

/**
 * Starts turn-by-turn navigation from where the user is.
 *
 * To one stop only: with an origin that is not near the user, Google Maps shows a preview.
 */
export function googleNavigationUrl(stop: LinkStop, mode: Schemas['TravelMode'] = 'DRIVE') {
  return googleUrl(mode, { destination: coordinates(stop), dir_action: 'navigate' });
}

/**
 * Cuts a long trip into links that every browser can open. Each part starts where the one before
 * ends.
 *
 * @returns An empty list if the trip fits into one link.
 */
export function partsOf<Stop>(stops: Stop[]): TripPart<Stop>[] {
  const legs = MAX_WAYPOINTS_IN_BROWSERS + 1;
  const last = stops.length - 1;
  if (last <= legs) return [];
  return Array.from({ length: Math.ceil(last / legs) }, (_, index) => {
    const start = index * legs;
    const end = Math.min(start + legs, last);
    return { from: start + 1, to: end + 1, stops: stops.slice(start, end + 1) };
  });
}

/** Waze knows one destination only and starts where the user is. */
export function wazeUrl(destination: LinkStop) {
  const query = new URLSearchParams({ ll: coordinates(destination), navigate: 'yes' });
  return `https://waze.com/ul?${query.toString()}`;
}
