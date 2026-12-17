/**
 * @file useAnnouncement.ts
 * @description Reads a text aloud when it appears.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module lib/useAnnouncement
 */
import { useEffect } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';

/**
 * Announces a text with VoiceOver. Android does the same by itself for a view with
 * `accessibilityLiveRegion`, which iOS does not know.
 *
 * @param text - Null for silence.
 */
export function useAnnouncement(text: string | null) {
  useEffect(() => {
    if (text && Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(text);
  }, [text]);
}
