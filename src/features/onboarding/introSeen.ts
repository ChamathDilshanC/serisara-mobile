/**
 * @file introSeen.ts
 * @description Whether this device has shown the intro. It belongs to the device and not to an
 *   account, like the language.
 * @author ChamathDilshanC
 * @created 2026-12-22
 * @lastModified 2026-12-22
 * @module features/onboarding/introSeen
 */
import { storage } from '@/lib/storage';

/** Where the flag is stored. Deleting the account keeps it. */
export const INTRO_KEY = 'intro-seen';
const SEEN = 'yes';

/** Read at once, so that the first screen never flashes before the intro. */
export function hasSeenIntro(): boolean {
  return storage.getItem(INTRO_KEY) === SEEN;
}

export function markIntroSeen() {
  storage.setItem(INTRO_KEY, SEEN);
}
