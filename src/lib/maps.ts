/**
 * @file maps.ts
 * @description Whether a Google map can be shown on this device.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module lib/maps
 */
import Constants from 'expo-constants';
import { Platform } from 'react-native';

/**
 * True if this build has a key for the map of this platform.
 *
 * Without one the Android map closes the app, so it must not be opened. Browsers have no
 * supported map.
 */
export function hasGoogleMap(): boolean {
  const keys = Constants.expoConfig?.extra?.googleMaps as
    Record<'android' | 'ios', boolean> | undefined;
  return Platform.OS === 'android' || Platform.OS === 'ios' ? keys?.[Platform.OS] === true : false;
}
