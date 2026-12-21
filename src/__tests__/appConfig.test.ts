/**
 * @file appConfig.test.ts
 * @description What a build contains: plain HTTP for development only, and no map.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-21
 * @module __tests__/appConfig
 */
import type { ExpoConfig } from 'expo/config';

import eas from '../../eas.json';

/** The app configuration as a build with this variant reads it. */
function configOf(variant?: string): ExpoConfig {
  const before = process.env.APP_VARIANT;
  if (variant) process.env.APP_VARIANT = variant;
  else delete process.env.APP_VARIANT;
  let config: ExpoConfig | undefined;
  jest.isolateModules(() => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports -- Read again per variant.
    config = (require('../../app.config') as { default: ExpoConfig }).default;
  });
  if (before === undefined) delete process.env.APP_VARIANT;
  else process.env.APP_VARIANT = before;
  if (!config) throw new Error('No configuration.');
  return config;
}

const buildProperties = (config: ExpoConfig) =>
  config.plugins?.find((plugin) => plugin[0] === 'expo-build-properties')?.[1];

test.each([
  ['development', true],
  ['production', false],
  [undefined, false],
])('variant %s: plain HTTP is %s', (variant, isAllowed) => {
  expect(buildProperties(configOf(variant))).toEqual({
    android: { usesCleartextTraffic: isAllowed },
  });
});

test('no build contains a map or a key for one', () => {
  const { ios, ...others } = configOf('production');
  // The names of the apps that links open are the only exception.
  const { LSApplicationQueriesSchemes: schemes, ...infoPlist } = ios?.infoPlist ?? {};
  expect(JSON.stringify([others, { ...ios, infoPlist }])).not.toMatch(/maps/i);
  expect(schemes).toEqual(['comgooglemaps', 'comgooglemapsurl', 'waze']);
});

test('every icon and picture of a build exists', () => {
  const pictures = JSON.stringify(configOf('production')).match(/\.\/assets\/[^"]+/g) ?? [];
  expect(pictures).toHaveLength(5);
  for (const path of pictures) expect(() => jest.requireActual(`../../${path}`)).not.toThrow();
});

test('only the development profile asks for that variant', () => {
  const variants = Object.entries(eas.build).map(([name, profile]) => [
    name,
    'env' in profile && 'APP_VARIANT' in profile.env ? profile.env.APP_VARIANT : undefined,
  ]);
  expect(variants).toEqual([
    ['base', undefined],
    ['development', 'development'],
    ['preview', undefined],
  ]);
});
