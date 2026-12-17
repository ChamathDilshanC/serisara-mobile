/**
 * @file env.ts
 * @description Validated configuration of the app. Expo replaces each `process.env.EXPO_PUBLIC_*` at build
 *   time, so every name must be written out.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module lib/env
 */

export type ApiMode = 'mock' | 'live';

export interface Env {
  apiMode: ApiMode;
  apiUrl: string;
  supabaseUrl: string;
  supabaseKey: string;
  /** Without it, no errors are reported. */
  sentryDsn: string | undefined;
  /** Without it, no usage is counted. */
  posthogKey: string | undefined;
  posthogHost: string;
}

type Values = Record<'mode' | 'apiUrl' | 'supabaseUrl' | 'supabaseKey', string | undefined> &
  Partial<Record<'sentryDsn' | 'posthogKey' | 'posthogHost', string>>;

const POSTHOG_HOST = 'https://us.i.posthog.com';

/**
 * Checks the configuration.
 *
 * Mock mode needs no addresses, so that the app starts straight after cloning.
 *
 * @throws Error if a value is missing or malformed. The message names the variable.
 */
export function readEnv(values: Values): Env {
  const mode = values.mode || 'mock';
  if (mode !== 'mock' && mode !== 'live') {
    throw new Error('EXPO_PUBLIC_API_MODE must be "mock" or "live".');
  }
  const url = (name: string, value: string | undefined) => {
    if (!value && mode === 'mock') return '';
    if (!value || !/^https?:\/\/[^/]+/.test(value)) throw new Error(`${name} must be a URL.`);
    return value.replace(/\/+$/, '');
  };
  if (mode === 'live' && !values.supabaseKey) {
    throw new Error('EXPO_PUBLIC_SUPABASE_ANON_KEY is missing.');
  }
  return {
    apiMode: mode,
    apiUrl: url('EXPO_PUBLIC_API_URL', values.apiUrl),
    supabaseUrl: url('EXPO_PUBLIC_SUPABASE_URL', values.supabaseUrl),
    supabaseKey: values.supabaseKey ?? '',
    sentryDsn: values.sentryDsn || undefined,
    posthogKey: values.posthogKey || undefined,
    posthogHost: url('EXPO_PUBLIC_POSTHOG_HOST', values.posthogHost || POSTHOG_HOST),
  };
}

export const env = readEnv({
  mode: process.env.EXPO_PUBLIC_API_MODE,
  apiUrl: process.env.EXPO_PUBLIC_API_URL,
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL,
  supabaseKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
  sentryDsn: process.env.EXPO_PUBLIC_SENTRY_DSN,
  posthogKey: process.env.EXPO_PUBLIC_POSTHOG_KEY,
  posthogHost: process.env.EXPO_PUBLIC_POSTHOG_HOST,
});
