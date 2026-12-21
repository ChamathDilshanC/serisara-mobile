/**
 * @file useOpenLink.ts
 * @description Opens a link outside the app and knows whether that failed.
 * @author ChamathDilshanC
 * @created 2026-12-21
 * @lastModified 2026-12-21
 * @module lib/useOpenLink
 */
import { useCallback, useState } from 'react';
import { Linking } from 'react-native';

/**
 * Opens the first link that the system accepts.
 *
 * Tries instead of asking `canOpenURL` first. Apple recommends that, and iOS then needs no list of
 * schemes in the build.
 *
 * @returns False if none could be opened. Never rejects.
 */
export async function openFirst(links: string[]) {
  for (const link of links) {
    try {
      await Linking.openURL(link);
      return true;
    } catch {
      // The error names the link with its coordinates, so it must not get into a log or a report.
    }
  }
  return false;
}

/** Show `LinkNotice` while `isFailed` is true. */
export function useOpenLink() {
  const [isFailed, setIsFailed] = useState(false);
  const open = useCallback(async (...links: string[]) => {
    setIsFailed(false);
    const isOpen = await openFirst(links);
    setIsFailed(!isOpen);
    return isOpen;
  }, []);
  return { open, isFailed };
}
