/**
 * @file analytics.ts
 * @description Anonymous usage statistics through PostHog. Does nothing unless the build has a
 *   key. Only the events listed here can be sent.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module lib/analytics
 */
import { env } from './env';
import { storage } from './storage';

/** Counts and choices only. Never names, places, positions, texts or IDs. */
interface Events {
  app_opened: { language: string };
  route_computed: { stops: number; travel_mode: string; alternatives: number };
  trip_saved: { stops: number; travel_mode: string };
  guide_downloaded: { places: number };
}

type Library = typeof import('posthog-react-native');
let client: InstanceType<Library['PostHog']> | null = null;

/** Call it once at the start. */
export function startAnalytics() {
  const key = env.posthogKey;
  if (!key || client) return;
  // An import would run the library in builds that do not use it.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { PostHog } = require('posthog-react-native') as Library;
  client = new PostHog(key, {
    host: env.posthogHost,
    customStorage: storage,
    // People are counted, not known.
    personProfiles: 'never',
    disableGeoip: true,
    // These events would carry the address that opened the app, with sign-in codes in it.
    captureAppLifecycleEvents: false,
    enableSessionReplay: false,
    // Not used.
    disableRemoteFeatureFlags: true,
    disableSurveys: true,
  });
}

/** Forgets the random ID of this installation. The next event gets a new one. */
export function resetAnalytics() {
  client?.reset();
}

export function track<Name extends keyof Events>(name: Name, properties: Events[Name]) {
  client?.capture(name, { ...properties });
}
