/**
 * @file env.test.ts
 * @description Validation of the app's configuration.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module lib/__tests__/env
 */
import { readEnv } from '@/lib/env';

const LIVE = {
  mode: 'live',
  apiUrl: 'https://api.example.test/',
  supabaseUrl: 'https://project.example.test',
  supabaseKey: 'publishable',
};

test('mock mode is the default and needs no addresses', () => {
  const env = readEnv({
    mode: undefined,
    apiUrl: undefined,
    supabaseUrl: undefined,
    supabaseKey: undefined,
  });
  expect(env.apiMode).toBe('mock');
});

test('live mode reads addresses without a trailing slash', () => {
  expect(readEnv(LIVE)).toEqual({
    apiMode: 'live',
    apiUrl: 'https://api.example.test',
    supabaseUrl: 'https://project.example.test',
    supabaseKey: 'publishable',
    posthogHost: 'https://us.i.posthog.com',
  });
});

test('reports and statistics are off without their keys', () => {
  expect(readEnv({ ...LIVE, sentryDsn: '', posthogKey: '' })).toMatchObject({
    sentryDsn: undefined,
    posthogKey: undefined,
  });
});

test.each([
  ['EXPO_PUBLIC_API_MODE', { ...LIVE, mode: 'offline' }],
  ['EXPO_PUBLIC_API_URL', { ...LIVE, apiUrl: 'api.example.test' }],
  ['EXPO_PUBLIC_SUPABASE_URL', { ...LIVE, supabaseUrl: undefined }],
  ['EXPO_PUBLIC_POSTHOG_HOST', { ...LIVE, posthogHost: 'eu.example.test' }],
  ['EXPO_PUBLIC_SUPABASE_ANON_KEY', { ...LIVE, supabaseKey: '' }],
])('a wrong value names its variable: %s', (name, values) => {
  expect(() => readEnv(values)).toThrow(name);
});
