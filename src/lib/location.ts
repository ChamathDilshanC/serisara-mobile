/**
 * @file location.ts
 * @description Where the user is. Asked for only after a tap, kept in memory only, and rounded
 *   before use.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-21
 * @module lib/location
 */
import { useQuery } from '@tanstack/react-query';
import * as Location from 'expo-location';
import { useCallback } from 'react';
import { Linking } from 'react-native';

import type { Position } from './geo';

/**
 * - `ready`: `position` is the user's
 * - `unasked`: the user has not decided yet
 * - `blocked`: refused for good, only the settings can change it
 * - `outside`: not in Sri Lanka, where the API has no data
 * - `unavailable`: allowed, but the device found no position
 */
export type LocationStatus =
  'loading' | 'ready' | 'unasked' | 'blocked' | 'outside' | 'unavailable';

/** Used without a position of the user. The centre of Kandy, in the middle of the island. */
export const FALLBACK_POSITION: Position = { lat: 7.291, lng: 80.636 };

const FRESH_MS = 5 * 60_000;
const TIMEOUT_MS = 10_000;

/** The area the API accepts. */
export function isInSriLanka({ lat, lng }: Position) {
  return lat >= 5.8 && lat <= 10 && lng >= 79.4 && lng <= 82;
}

/** About 100 metres. Exact enough for distances, and it does not reveal a house. */
const round = (degrees: number) => Math.round(degrees * 1000) / 1000;

async function readDevice() {
  const known = await Location.getLastKnownPositionAsync({ maxAge: FRESH_MS }).catch(() => null);
  if (known) return known;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const limit = new Promise<null>((resolve) => {
    timer = setTimeout(() => resolve(null), TIMEOUT_MS);
  });
  const current = Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
  const found = await Promise.race([current.catch(() => null), limit]);
  clearTimeout(timer);
  return found;
}

async function locate(): Promise<{ status: LocationStatus; position: Position | null }> {
  const permission = await Location.getForegroundPermissionsAsync();
  if (!permission.granted) {
    return { status: permission.canAskAgain ? 'unasked' : 'blocked', position: null };
  }
  const found = await readDevice();
  if (!found) return { status: 'unavailable', position: null };
  const position = { lat: round(found.coords.latitude), lng: round(found.coords.longitude) };
  return isInSriLanka(position)
    ? { status: 'ready', position }
    : { status: 'outside', position: null };
}

/** The user's position if it is known and in Sri Lanka, and a function that asks for it. */
export function useUserPosition() {
  const { data, refetch } = useQuery({
    queryKey: ['position'],
    queryFn: locate,
    // A permission can change in the settings, so anything but a position is checked again.
    staleTime: ({ state }) => (state.data?.status === 'ready' ? FRESH_MS : 0),
  });
  const status = data?.status ?? 'loading';

  /** Asks for the permission, or opens the settings. Resolves to the position if it is known then. */
  const ask = useCallback(async (): Promise<Position | null> => {
    if (status === 'blocked') {
      // Not available in browsers. If it fails, the text about the location stays on the screen.
      await Linking.openSettings?.().catch(() => undefined);
      return null;
    }
    await Location.requestForegroundPermissionsAsync();
    const answer = await refetch();
    return answer.data?.position ?? null;
  }, [status, refetch]);

  return { status, position: data?.position ?? null, ask };
}
