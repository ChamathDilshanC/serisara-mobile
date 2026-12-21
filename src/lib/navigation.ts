/**
 * @file navigation.ts
 * @description Links that hand a route or a destination over to Google Maps or Waze. They carry
 *   coordinates only and need no key. Each function returns every link that can do the job, the
 *   best one first, for `openFirst`. Rules: https://developers.google.com/maps/documentation/urls
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-21
 * @module lib/navigation
 */
import { Platform } from 'react-native';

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

/** Apple Maps has no motorbikes. */
const APPLE_MODES = {
  DRIVE: 'driving',
  TWO_WHEELER: 'driving',
  BICYCLE: 'cycling',
  WALK: 'walking',
} satisfies Record<Schemas['TravelMode'], string>;

/** Browsers on phones keep only three stops in between. The app of Google Maps keeps nine. */
const MAX_WAYPOINTS_IN_BROWSERS = 3;

const coordinates = ({ position: { lat, lng } }: LinkStop) => `${lat},${lng}`;

/**
 * Shows the way through all stops as a preview, where the user chooses a route and starts.
 *
 * Google Maps offers other routes only without stops in between.
 *
 * @param stops - In order, ten at most. A single one is a destination from where the user is now.
 * @returns On iOS the app of Google Maps, the web link and Apple Maps. Elsewhere the web link, which
 *   opens the app by itself.
 */
export function googleMapsLinks(stops: LinkStop[], mode: Schemas['TravelMode'] = 'DRIVE') {
  const [first] = stops;
  // Without an origin, both start at the current position, which is newer than ours.
  const origin = first && stops.length > 1 && !first.isUserPosition ? coordinates(first) : null;
  const between = stops.slice(1, -1).map(coordinates);
  const destination = stops.slice(-1).map(coordinates).join();

  const google = new URLSearchParams({ api: '1', travelmode: GOOGLE_MODES[mode] });
  if (origin) google.set('origin', origin);
  google.set('destination', destination);
  if (between.length > 0) google.set('waypoints', between.join('|'));
  const address = `www.google.com/maps/dir/?${google.toString()}`;
  if (Platform.OS !== 'ios') return [`https://${address}`];

  // Needs iOS 18.4: https://developer.apple.com/documentation/mapkit/unified-map-urls
  const apple = new URLSearchParams({ mode: APPLE_MODES[mode] });
  if (origin) apple.set('source', origin);
  for (const stop of between) apple.append('waypoint', stop);
  apple.set('destination', destination);
  return [
    // Hands the web link to the app. The scheme `comgooglemaps` knows no stops in between.
    `comgooglemapsurl://${address}`,
    `https://${address}`,
    `https://maps.apple.com/directions?${apple.toString()}`,
  ];
}

/** The smallest zoom of Google Maps that shows the whole distance on a phone. */
const ZOOMS: Record<Schemas['ExploreRadius'], number> = { 5: 12, 10: 11, 25: 10, 50: 9 };

/** The map around a point, without a search and without a mark. */
export function googleMapsAreaLinks(
  { lat, lng }: Position,
  radius: Schemas['ExploreRadius'],
): string[] {
  const zoom = ZOOMS[radius];
  const google = new URLSearchParams({
    api: '1',
    map_action: 'map',
    center: `${lat},${lng}`,
    zoom: String(zoom),
  });
  const address = `www.google.com/maps/@?${google.toString()}`;
  if (Platform.OS !== 'ios') return [`https://${address}`];
  const apple = new URLSearchParams({ ll: `${lat},${lng}`, z: String(zoom) });
  return [
    `comgooglemapsurl://${address}`,
    `https://${address}`,
    `https://maps.apple.com/?${apple.toString()}`,
  ];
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
export function wazeLinks(destination: LinkStop) {
  const query = new URLSearchParams({ ll: coordinates(destination), navigate: 'yes' }).toString();
  const web = `https://waze.com/ul?${query}`;
  return Platform.OS === 'ios' ? [`waze://?${query}`, web] : [web];
}
