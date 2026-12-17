/**
 * @file app.config.ts
 * @description Expo configuration. Values that differ per environment come from environment variables.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module app.config
 */
import type { ExpoConfig } from 'expo/config';

import en from './src/lib/i18n/locales/en.json';

const config: ExpoConfig = {
  name: 'Serisara',
  slug: 'serisara',
  scheme: 'serisara',
  version: '0.1.0',
  orientation: 'portrait',
  userInterfaceStyle: 'light',
  icon: './assets/icon.png',
  ios: { bundleIdentifier: 'lk.serisara.app', supportsTablet: true },
  android: {
    package: 'lk.serisara.app',
    adaptiveIcon: { foregroundImage: './assets/adaptive-icon.png', backgroundColor: '#1B1B1B' },
  },
  web: { bundler: 'metro', output: 'single', favicon: './assets/favicon.png' },
  plugins: [
    'expo-router',
    'expo-localization',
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
