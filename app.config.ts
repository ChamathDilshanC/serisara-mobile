/**
 * @file app.config.ts
 * @description Expo configuration. Values that differ per environment come from environment variables.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-21
 * @module app.config
 */
import type { ExpoConfig } from 'expo/config';

import en from './src/lib/i18n/locales/en.json';
import si from './src/lib/i18n/locales/si.json';
import ta from './src/lib/i18n/locales/ta.json';

/** Texts that iOS shows itself. English is the default below. */
const systemTexts = ({ location }: typeof en) => ({
  ios: { NSLocationWhenInUseUsageDescription: location.reason },
});

// Set by the "development" profile in eas.json. That build talks to a laptop in the same network,
// which has no certificate. Every other build refuses plain HTTP.
const isDevelopmentBuild = process.env.APP_VARIANT === 'development';

const config: ExpoConfig = {
  name: 'Serisara',
  slug: 'serisara',
  scheme: 'serisara',
  version: '0.1.0',
  orientation: 'portrait',
  userInterfaceStyle: 'light',
  icon: './assets/icon.png',
  ios: {
    bundleIdentifier: 'lk.serisara.app',
    supportsTablet: true,
    // Lets `canOpenURL` see whether these are installed. Opening them works without the list.
    infoPlist: { LSApplicationQueriesSchemes: ['comgooglemaps', 'comgooglemapsurl', 'waze'] },
  },
  android: {
    package: 'lk.serisara.app',
    adaptiveIcon: {
      foregroundImage: './assets/adaptive-icon.png',
      // Android colours this one itself when the user chose themed icons.
      monochromeImage: './assets/adaptive-icon-monochrome.png',
      backgroundColor: '#1B1B1B',
    },
  },
  locales: { si: systemTexts(si), ta: systemTexts(ta) },
  web: { bundler: 'metro', output: 'single', favicon: './assets/favicon.png' },
  plugins: [
    'expo-router',
    // Lists the languages in the settings of the system, where each app can have its own.
    ['expo-localization', { supportedLocales: ['en', 'si', 'ta'] }],
    'expo-web-browser',
    ['expo-build-properties', { android: { usesCleartextTraffic: isDevelopmentBuild } }],
    // Nothing is locked with the face, so the permission text is left out.
    ['expo-secure-store', { faceIDPermission: false }],
    [
      'expo-location',
      {
        locationWhenInUsePermission: en.location.reason,
        // Only used while the app is open.
        locationAlwaysAndWhenInUsePermission: false,
        locationAlwaysPermission: false,
      },
    ],
    [
      'expo-splash-screen',
      { image: './assets/splash-icon.png', imageWidth: 120, backgroundColor: '#FFFFFF' },
    ],
  ],
  experiments: { typedRoutes: true },
};

export default config;
