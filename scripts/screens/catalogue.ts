/**
 * @file catalogue.ts
 * @description Every screen of the gallery, in the order of a first use: its file name, name, group,
 *   short description and the tone of the status bar above it.
 * @author ChamathDilshanC
 * @created 2026-12-24
 * @lastModified 2026-12-24
 * @module scripts/screens/catalogue
 */
import type { StatusBarTone } from './frame.ts';

export interface Screen {
  /** Also the file name, after the position: "06-home.png". */
  id: string;
  group: string;
  title: string;
  /** One or two lines under the phone. */
  description: string;
  statusBar: StatusBarTone;
}

/** The gallery's folder, from the root of the repository. */
export const GALLERY_DIR = 'docs/screens';

/** Longest description that still fits in two lines under the phone. */
export const MAX_DESCRIPTION = 120;

export const SCREENS: readonly Screen[] = [
  {
    id: 'intro-discover',
    group: 'Start',
    title: 'Intro: discover',
    description:
      'The first of three intro pages: temples, waterfalls and hidden places near you or any town.',
    statusBar: 'dark',
  },
  {
    id: 'intro-plan',
    group: 'Start',
    title: 'Intro: plan',
    description:
      'Add stops, say how long you stay and see when you arrive. Then drive with Google Maps or Waze.',
    statusBar: 'dark',
  },
  {
    id: 'intro-ready',
    group: 'Start',
    title: 'Intro: ready',
    description:
      'Weather at every stop, saved trips without a signal, and the app in English, Sinhala or Tamil.',
    statusBar: 'dark',
  },
  {
    id: 'sign-in',
    group: 'Start',
    title: 'Sign in',
    description:
      'No password: a code by email, or Google. A new address gets an account automatically.',
    statusBar: 'dark',
  },
  {
    id: 'code',
    group: 'Start',
    title: 'Code from the email',
    description:
      'The six digits from the email, one per box, and a new code when the first one is lost.',
    statusBar: 'dark',
  },
  {
    id: 'home',
    group: 'Discover',
    title: 'Home',
    description:
      'A greeting, search, the weather where you are, and popular places as cards that open into an article.',
    statusBar: 'dark',
  },
  {
    id: 'search',
    group: 'Discover',
    title: 'Search',
    description:
      'Our own places first, then towns and addresses from the map provider, which it credits.',
    statusBar: 'dark',
  },
  {
    id: 'filters',
    group: 'Discover',
    title: 'Filters',
    description: 'Narrow the places down by kind and by distance from you.',
    statusBar: 'dark',
  },
  {
    id: 'place-details',
    group: 'Discover',
    title: 'Place details',
    description:
      'Photo with its credit, distance, the weather there, overview, details and tips, and Add to trip.',
    statusBar: 'light',
  },
  {
    id: 'weather',
    group: 'Discover',
    title: 'Weather',
    description:
      'The forecast of MET Norway: now, the next 24 hours and days, with rain, wind, UV, sunrise and sunset.',
    statusBar: 'light',
  },
  {
    id: 'found-place',
    group: 'Discover',
    title: 'Place from the map',
    description:
      'A town or address from the map provider, with its credits, the weather there and Add to trip.',
    statusBar: 'dark',
  },
  {
    id: 'explore',
    group: 'Explore',
    title: 'Explore nearby',
    description:
      'Places around you or a chosen town, within 5 to 50 km, by kind, each with its weather.',
    statusBar: 'dark',
  },
  {
    id: 'area',
    group: 'Explore',
    title: 'Choose an area',
    description: 'Explore around your own location, or search for any town or place in Sri Lanka.',
    statusBar: 'dark',
  },
  {
    id: 'add-to-trip',
    group: 'Explore',
    title: 'Add to a trip',
    description: 'Put a place into the trip you are planning, into a new one or into a saved one.',
    statusBar: 'dark',
  },
  {
    id: 'trips',
    group: 'Plan',
    title: 'Trips',
    description:
      'Your saved trips, and at the bottom, within reach of the thumb, Plan a trip or Continue planning.',
    statusBar: 'dark',
  },
  {
    id: 'trip',
    group: 'Plan',
    title: 'Trip planner',
    description:
      'Up to 10 stops in the order you drag them, the vehicle, the start time and the best order.',
    statusBar: 'dark',
  },
  {
    id: 'stop',
    group: 'Plan',
    title: 'A stop',
    description: 'Give a stop your own name, say how long you stay there, move it or remove it.',
    statusBar: 'dark',
  },
  {
    id: 'start-time',
    group: 'Plan',
    title: 'Start time',
    description:
      'Leave now, or on a day and time within the next nine days. Arrival times count from it.',
    statusBar: 'dark',
  },
  {
    id: 'route',
    group: 'Plan',
    title: 'Route',
    description:
      'Arrival time and weather at each stop, estimated without live traffic, then Google Maps or Waze.',
    statusBar: 'dark',
  },
  {
    id: 'saved-trip',
    group: 'Plan',
    title: 'Saved trip',
    description:
      'One saved trip with its stops, the way to its route, and a way to change or delete it.',
    statusBar: 'dark',
  },
  {
    id: 'saved',
    group: 'Saved',
    title: 'Saved places',
    description:
      'The places you saved, also without a connection, and the way to the offline guides.',
    statusBar: 'dark',
  },
  {
    id: 'offline-guides',
    group: 'Saved',
    title: 'Offline guides',
    description: 'Download a region to keep its places, tips and photos on the phone.',
    statusBar: 'dark',
  },
  {
    id: 'no-connection',
    group: 'Saved',
    title: 'Without a connection',
    description: 'A line at the top says so. Saved trips, places and offline guides keep working.',
    statusBar: 'light',
  },
  {
    id: 'profile',
    group: 'Account',
    title: 'Profile',
    description:
      'Your name, the language, the intro again, the terms and the privacy policy, and sign-out.',
    statusBar: 'dark',
  },
  {
    id: 'delete-account',
    group: 'Account',
    title: 'Delete account',
    description: 'What is deleted, then a code by email to be sure that it is you.',
    statusBar: 'dark',
  },
  {
    id: 'delete-account-confirm',
    group: 'Account',
    title: 'Last question',
    description: 'One more question before the account and everything in it is deleted for good.',
    statusBar: 'dark',
  },
  {
    id: 'home-sinhala',
    group: 'Languages',
    title: 'Home in Sinhala',
    description: 'Every screen in Sinhala, set in Noto Sans Sinhala.',
    statusBar: 'dark',
  },
  {
    id: 'home-tamil',
    group: 'Languages',
    title: 'Home in Tamil',
    description: 'Every screen in Tamil, set in Noto Sans Tamil.',
    statusBar: 'dark',
  },
];

/** Position in the gallery with two digits, such as "06". */
export function numberOf(screen: Screen): string {
  return String(SCREENS.indexOf(screen) + 1).padStart(2, '0');
}

/** File name of the framed picture, such as "06-home.png". */
export function fileOf(screen: Screen): string {
  return `${numberOf(screen)}-${screen.id}.png`;
}

/** The groups in gallery order, each with its screens. */
export function groupsOf(screens: readonly Screen[]): [string, Screen[]][] {
  const groups = new Map<string, Screen[]>();
  for (const screen of screens) {
    groups.set(screen.group, [...(groups.get(screen.group) ?? []), screen]);
  }
  return [...groups];
}
