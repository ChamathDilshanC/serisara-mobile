/**
 * @file explore.ts
 * @description Places to explore in mock mode. Real sights with approximate positions, and what the API answers around a point.
 * @author ChamathDilshanC
 * @created 2026-12-21
 * @lastModified 2026-12-21
 * @module lib/api/mock/explore
 */
import { distanceBetween } from '@/lib/geo';
import { selectNearby } from '@/lib/places';

import type { Schemas } from '../client';
import { PLACES } from './places';

type Category = Schemas['ExploreCategory'];
type Sight = Schemas['PlaceDetails'] & { category: Category; is_known: boolean };

export const SIGHTS: Sight[] = (
  [
    ['kandy-lake', 'Kandy Lake', 'nature', 7.291, 80.643, true],
    ['udawattakele', 'Udawattakele Forest', 'nature', 7.299, 80.643, true],
    ['botanical-garden', 'Royal Botanical Garden', 'nature', 7.269, 80.596, true],
    ['national-museum-kandy', 'National Museum', 'heritage', 7.294, 80.642, true],
    ['tea-museum', 'Ceylon Tea Museum', 'heritage', 7.265, 80.628, false],
    ['bahirawakanda', 'Bahirawakanda Viewpoint', 'viewpoint', 7.296, 80.63, false],
    ['arthurs-seat', "Arthur's Seat", 'viewpoint', 7.289, 80.638, false],
    ['huluganga', 'Huluganga Falls', 'waterfall', 7.391, 80.751, false],
    ['commonwealth-cemetery', 'Commonwealth War Cemetery', 'attraction', 7.284, 80.624, true],
    ['embekke', 'Embekke Devalaya', 'temple', 7.217, 80.567, true],
    ['little-adams-peak', "Little Adam's Peak", 'hike', 6.869, 81.063, true],
    ['ravana-falls', 'Ravana Falls', 'waterfall', 6.841, 81.055, true],
    ['demodara-loop', 'Demodara Loop', 'attraction', 6.9, 81.061, true],
    ['ella-spice-garden', 'Ella Spice Garden', 'nature', 6.872, 81.05, false],
    ['jungle-beach', 'Jungle Beach', 'beach', 6.018, 80.236, false],
    ['maritime-museum', 'Maritime Museum', 'heritage', 6.028, 80.218, true],
  ] as const
).map(([id, name, category, lat, lng, is_known]) => ({
  provider_place_id: `mock-${id}`,
  name,
  address: null,
  category,
  lat,
  lng,
  is_known,
  types: [],
}));

export function explore(query: URLSearchParams, headers: Headers): Schemas['ExploreResponse'] {
  const from = { lat: Number(query.get('lat')), lng: Number(query.get('lng')) };
  const radiusM = Number(query.get('radius_km') ?? 10) * 1000;
  const category = query.get('category');
  const isMember = headers.has('Authorization');
  return {
    own_places: selectNearby(PLACES, from, { radiusM, sort: 'distance', category }),
    places: (isMember ? SIGHTS : [])
      .map(({ address: _address, types: _types, ...sight }) => ({
        ...sight,
        distance_m: Math.round(distanceBetween(from, sight)),
      }))
      .filter((sight) => sight.distance_m <= radiusM)
      // Like the API: temples only if they are asked for.
      .filter((sight) => (category ? sight.category === category : sight.category !== 'temple'))
      .sort((a, b) => a.distance_m - b.distance_m),
    provider_status: isMember ? 'ok' : 'sign_in_required',
  };
}
