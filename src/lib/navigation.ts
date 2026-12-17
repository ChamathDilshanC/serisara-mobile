/**
 * @file navigation.ts
 * @description Links that hand a destination over to Google Maps.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module lib/navigation
 */
import type { Position } from './geo';

const coordinates = ({ lat, lng }: Position) => `${lat},${lng}`;

/** Opens the app if it is installed, the website otherwise. The place ID makes the target exact. */
export function googleMapsDirectionsUrl(destination: Position, googlePlaceId?: string | null) {
  const query = new URLSearchParams({ api: '1', destination: coordinates(destination) });
  if (googlePlaceId) query.set('destination_place_id', googlePlaceId);
  return `https://www.google.com/maps/dir/?${query.toString()}`;
}
