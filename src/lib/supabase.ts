/**
 * @file supabase.ts
 * @description The Supabase client of live mode. It keeps the session and reads the tables that
 *   row level security opens to their owner.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module lib/supabase
 */
import './webCrypto';

import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

import { env } from './env';
import { secureStorage } from './secureStorage';

export const SESSION_KEY = 'serisara-session';

let client: SupabaseClient | null = null;

/**
 * Returns the client and creates it at the first call.
 *
 * @throws Error in mock mode, which has no Supabase.
 */
export function getSupabase(): SupabaseClient {
  if (env.apiMode === 'mock') throw new Error('Mock mode has no Supabase.');
  if (client) return client;
  const created = createClient(env.supabaseUrl, env.supabaseKey, {
    auth: {
      storage: secureStorage,
      storageKey: SESSION_KEY,
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
      // The address that Google sign-in returns to holds a code that only this app can use.
      flowType: 'pkce',
    },
  });
  if (Platform.OS !== 'web') {
    // In the background the timers of the refresh are unreliable.
    AppState.addEventListener('change', (state) => {
      if (state === 'active') void created.auth.startAutoRefresh();
      else void created.auth.stopAutoRefresh();
    });
  }
  client = created;
  return created;
}
