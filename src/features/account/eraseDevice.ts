/**
 * @file eraseDevice.ts
 * @description Removes everything the app keeps on this device after the account is gone.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-22
 * @module features/account/eraseDevice
 */
import { Image } from 'expo-image';

import { INTRO_KEY } from '@/features/onboarding';
import { useRecents } from '@/features/search';
import { resetAnalytics } from '@/lib/analytics';
import { auth } from '@/lib/auth';
import { LANGUAGE_KEY } from '@/lib/i18n';
import { reportError } from '@/lib/monitoring';
import { eraseOfflineData } from '@/lib/offline';
import { storage } from '@/lib/storage';
import { useExploreSearch } from '@/stores/exploreSearch';
import { useTripDraft } from '@/stores/tripDraft';

/**
 * The language and whether the intro was shown belong to the device and not to the account, so
 * the app stays readable and does not start over.
 */
const DEVICE_KEYS = [LANGUAGE_KEY, INTRO_KEY];

function eraseSettings() {
  const kept = DEVICE_KEYS.map((key) => [key, storage.getItem(key)] as const);
  storage.clear();
  for (const [key, value] of kept) if (value) storage.setItem(key, value);
}

/** Signing out comes first, so that the sync has stopped before its data goes away. */
const STEPS: (() => unknown)[] = [
  () => auth.signOut(),
  eraseOfflineData,
  () => useTripDraft.getState().clear(),
  () => useExploreSearch.getState().reset(),
  () => useRecents.getState().clear(),
  () => resetAnalytics(),
  // Last, because the steps before may write once more.
  eraseSettings,
  () => Image.clearMemoryCache(),
  () => Image.clearDiskCache(),
];

/**
 * Signs out and empties the device.
 *
 * The account is already gone when this runs, so a step that fails is reported and must not keep
 * the others from running.
 */
export async function eraseDevice(): Promise<void> {
  for (const step of STEPS) {
    try {
      await step();
    } catch (error) {
      reportError(error);
    }
  }
}
