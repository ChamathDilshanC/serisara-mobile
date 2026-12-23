/**
 * @file places.ts
 * @description Invented sample content for mock mode. Positions are approximate, and ratings,
 *   tips and texts are made up. The photos are real files of Wikimedia Commons with their real
 *   authors and licences, loaded from Commons, so mock mode looks like the app with photos.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module lib/api/mock/places
 */
import type { Schemas } from '../client';

type Place = Schemas['CuratedPlaceDetails'];
type Photo = Schemas['PlacePhoto'];

const LICENCES = {
  'CC BY 2.0': 'https://creativecommons.org/licenses/by/2.0',
  'CC BY 3.0': 'https://creativecommons.org/licenses/by/3.0',
  'CC BY-SA 3.0': 'https://creativecommons.org/licenses/by-sa/3.0',
  'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0',
  CC0: 'https://creativecommons.org/publicdomain/zero/1.0',
} as const;

/** A file of Wikimedia Commons, at the width the import stores. */
function commons(file: string, credit: string, licence: keyof typeof LICENCES): Photo {
  const name = file.replaceAll(' ', '_');
  return {
    url: `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(name)}?width=1280`,
    credit,
    license_name: licence,
    license_url: LICENCES[licence],
    source_url: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(name)}`,
  };
}

/** Photos by the number of the place; places without an entry have none, as some real ones. */
const PHOTOS: Partial<Record<number, Photo[]>> = {
  1: [
    commons('Diyaluma Sri Lanka.jpg', 'Dilu753', 'CC BY-SA 4.0'),
    commons('Diyaluma Falls 1.jpg', 'Travel Local', 'CC BY 2.0'),
    commons('Upper Diyaluma Nature Scene.jpg', 'Sampathbandaraliyanage', 'CC BY-SA 4.0'),
  ],
  3: [
    commons('Unawatuna.jpg', 'Bernard Gagnon', 'CC BY-SA 3.0'),
    commons('Seascape-unawatuna (Unsplash).jpg', 'Rowan Heuvel insolitus', 'CC0'),
    commons('Unawatuna Beach.jpg', 'Kondephy', 'CC BY-SA 4.0'),
  ],
  4: [
    commons('Temple of the tooth Relic, Kandy.jpg', 'Dulmini Balasooriya', 'CC BY-SA 4.0'),
    commons(
      'Relic Tooth Temple. Kandy, Sri Lanka.(Thewava).jpg',
      'Krishantha Piyanandana',
      'CC BY-SA 4.0',
    ),
  ],
  5: [
    commons('Panorama from Pidurangala Rock.jpg', 'HasinduChamika', 'CC BY-SA 4.0'),
    commons('Aussicht vom Pidurangala-Fels.jpg', 'Westbeachzero', 'CC BY-SA 3.0'),
  ],
  6: [
    commons('Nine Arches Bridge in Ella.jpg', 'Knthabrew', 'CC BY-SA 4.0'),
    commons('Nine arch bridge 2019.jpg', 'Ghost Rider 2001', 'CC BY-SA 4.0'),
  ],
  7: [
    commons('Façades de Galle (8412667594).jpg', 'Jérôme Decq', 'CC BY 2.0'),
    commons('Galle rickshaw (8411569883).jpg', 'Jérôme Decq', 'CC BY 2.0'),
  ],
};

function place(
  number: number,
  name: string,
  category: string,
  district: string,
  [lat, lng]: [number, number],
  rest: Pick<Place, 'description' | 'visit_minutes' | 'rating' | 'reviews_count'> & {
    gem?: boolean;
    tips?: string[];
  },
): Place {
  return {
    id: `00000000-0000-4000-8000-${String(number).padStart(12, '0')}`,
    name,
    category,
    district,
    lat,
    lng,
    google_place_id: null,
    description: rest.description,
    visit_minutes: rest.visit_minutes,
    rating: rest.rating,
    reviews_count: rest.reviews_count,
    is_hidden_gem: rest.gem ?? false,
    photos: PHOTOS[number] ?? [],
    tips: (rest.tips ?? []).map((body, index) => ({ body, lang: 'en', upvotes: 9 - index * 4 })),
  };
}

export const PLACES: Place[] = [
  place(1, 'Diyaluma Falls', 'waterfall', 'Badulla', [6.733, 81.032], {
    description:
      'One of the tallest waterfalls on the island. The upper part has a chain of natural rock pools with a wide view over the plains, and it is reached by a path through tall grass. The path is steep in places and has little shade, so an early start makes it much easier. After heavy rain the rocks are slippery and the pools are not safe.',
    visit_minutes: 180,
    rating: 4.8,
    reviews_count: 36,
    gem: true,
    tips: [
      'Start before 8 in the morning. The path has no shade later on.',
      'Wear shoes with grip. The rocks around the pools are smooth.',
    ],
  }),
  place(2, 'Ella Rock', 'hike', 'Badulla', [6.857, 81.047], {
    description:
      'A half-day hike along the railway line and through tea fields to a cliff above the Ella gap. The last part through the eucalyptus forest is steep.',
    visit_minutes: 240,
    rating: 4.6,
    reviews_count: 52,
    gem: true,
    tips: ['Take water with you. There is only one small stall on the way.'],
  }),
  place(3, 'Unawatuna Beach', 'beach', 'Galle', [6.01, 80.249], {
    description: 'A curved bay with calm water for most of the year, a short ride from Galle Fort.',
    visit_minutes: 150,
    rating: 4.3,
    reviews_count: 81,
  }),
  place(4, 'Temple of the Tooth', 'temple', 'Kandy', [7.294, 80.641], {
    description:
      'The most important Buddhist temple in the country, beside the lake in Kandy. Shoulders and knees must be covered.',
    visit_minutes: 90,
    rating: 4.7,
    reviews_count: 140,
    tips: ['The evening ceremony is busy. Come half an hour early.'],
  }),
  place(5, 'Pidurangala Rock', 'viewpoint', 'Matale', [7.967, 80.763], {
    description:
      'The rock next to Sigiriya, with the best view of it. The last metres are a scramble over boulders.',
    visit_minutes: 120,
    rating: 4.9,
    reviews_count: 64,
    gem: true,
  }),
  place(6, 'Nine Arch Bridge', 'viewpoint', 'Badulla', [6.877, 81.061], {
    description:
      'A stone railway bridge in the jungle near Ella. Trains cross it a few times a day.',
    visit_minutes: 60,
    rating: 4.5,
    reviews_count: 97,
  }),
  place(7, 'Galle Fort', 'viewpoint', 'Galle', [6.027, 80.217], {
    description: 'An old walled town by the sea. Walk the ramparts before sunset.',
    visit_minutes: 180,
    rating: 4.6,
    reviews_count: 120,
  }),
  place(8, 'Bambarakanda Falls', 'waterfall', 'Badulla', [6.773, 80.831], {
    description: 'A thin, very tall fall in a pine forest, with far fewer visitors than others.',
    visit_minutes: 90,
    rating: null,
    reviews_count: 0,
    gem: true,
  }),
  place(9, 'Hiriketiya Bay', 'beach', 'Matara', [5.961, 80.708], {
    description: 'A small horseshoe bay with palm trees and gentle waves for beginners.',
    visit_minutes: 180,
    rating: 4.4,
    reviews_count: 45,
  }),
  place(10, 'Pettah Market', 'food', 'Colombo', [6.938, 79.852], {
    description: 'A busy quarter of narrow market streets. Good for fruit, spices and short eats.',
    visit_minutes: 90,
    rating: 4.1,
    reviews_count: 33,
  }),
  place(11, 'Ambuluwawa Tower', 'viewpoint', 'Kandy', [7.161, 80.547], {
    description: 'A thin spiral tower on a hilltop with a view in every direction.',
    visit_minutes: 90,
    rating: 4.2,
    reviews_count: 58,
  }),
  place(12, 'Hanthana Range', 'hike', 'Kandy', [7.25, 80.62], {
    description: 'Seven grassy peaks above Kandy. Fog comes quickly in the afternoon.',
    visit_minutes: 240,
    rating: 4.5,
    reviews_count: 21,
    gem: true,
  }),
];

export const REGIONS: Schemas['OfflineRegion'][] = [
  {
    id: '00000000-0000-4000-8000-000000000101',
    name: 'Ella and surroundings',
    bbox: [80.8, 6.7, 81.15, 6.95],
    places_count: 4,
    version: 1,
    updated_at: '2026-12-17T00:00:00Z',
  },
  {
    id: '00000000-0000-4000-8000-000000000102',
    name: 'South coast',
    bbox: [80.2, 5.9, 80.8, 6.1],
    places_count: 3,
    version: 1,
    updated_at: '2026-12-17T00:00:00Z',
  },
];

/** Sinhala names of some places, by ID. The real API searches them too. */
export const SINHALA_NAMES: Partial<Record<string, string>> = {
  '00000000-0000-4000-8000-000000000001': 'දියලුම ඇල්ල',
  '00000000-0000-4000-8000-000000000002': 'ඇල්ල ගල',
  '00000000-0000-4000-8000-000000000003': 'උණවටුන වෙරළ',
  '00000000-0000-4000-8000-000000000004': 'ශ්‍රී දළදා මාළිගාව',
  '00000000-0000-4000-8000-000000000005': 'පිදුරංගල',
};

/** Stand-ins for the answers of the map provider. */
export const TOWNS: Schemas['PlaceDetails'][] = (
  [
    ['colombo', 'Colombo Fort', 'Colombo', 6.934, 79.85],
    ['kandy', 'Kandy', 'Central Province', 7.291, 80.636],
    ['ella', 'Ella', 'Uva Province', 6.873, 81.049],
    ['galle', 'Galle', 'Southern Province', 6.033, 80.215],
    ['nuwara-eliya', 'Nuwara Eliya', 'Central Province', 6.97, 80.783],
    ['sigiriya', 'Sigiriya', 'Central Province', 7.957, 80.76],
    ['mirissa', 'Mirissa', 'Southern Province', 5.948, 80.472],
    ['negombo', 'Negombo', 'Western Province', 7.209, 79.838],
    ['jaffna', 'Jaffna', 'Northern Province', 9.661, 80.025],
    ['trincomalee', 'Trincomalee', 'Eastern Province', 8.587, 81.215],
  ] as const
).map(([id, name, address, lat, lng]) => ({
  provider_place_id: `mock-${id}`,
  name,
  address,
  lat,
  lng,
  types: ['locality'],
}));
