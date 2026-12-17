/**
 * @file live.ts
 * @description Sign-in with Supabase Auth: codes by email, and Google through the system's
 *   browser window.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module lib/auth/live
 */
import { isAuthApiError, isAuthRetryableFetchError } from '@supabase/supabase-js';
import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';

import { env } from '@/lib/env';
import { secureStorage } from '@/lib/secureStorage';
import { getSupabase, SESSION_KEY } from '@/lib/supabase';

import { AuthProblem, type AuthProblemKind, type AuthService, type AuthUser } from './types';

/** Must be in the redirect list of the Supabase project, letter by letter. */
const redirectUrl = () =>
  Platform.OS === 'web' ? `${window.location.origin}/auth` : 'serisara://auth';

const KINDS: Record<string, AuthProblemKind> = {
  otp_expired: 'wrongCode',
  email_address_invalid: 'invalidEmail',
  validation_failed: 'invalidEmail',
};

function toProblem(error: Error) {
  let kind: AuthProblemKind = 'unknown';
  if (isAuthRetryableFetchError(error)) kind = error.status ? 'unavailable' : 'network';
  else if (isAuthApiError(error)) {
    kind = error.status === 429 ? 'rateLimited' : (KINDS[error.code ?? ''] ?? 'unknown');
  }
  return new AuthProblem(kind, error.message);
}

const toUser = (user: { id: string; email?: string }): AuthUser => ({
  id: user.id,
  email: user.email ?? null,
});

/** The user of the stored session, also if its access token has run out. */
async function readStoredUser(): Promise<AuthUser | null> {
  try {
    const { user } = JSON.parse((await secureStorage.getItem(SESSION_KEY)) ?? '{}');
    return user?.id ? toUser(user) : null;
  } catch {
    return null;
  }
}

export const liveAuth: AuthService = {
  watch(onUser) {
    const { data } = getSupabase().auth.onAuthStateChange((event, session) => {
      if (session) onUser(toUser(session.user));
      // After an hour without a connection Supabase cannot renew the token and reports no session,
      // but keeps it stored. The user is still signed in and needs the saved trips offline.
      else if (event === 'INITIAL_SESSION') void readStoredUser().then(onUser);
      else if (event === 'SIGNED_OUT') onUser(null);
    });
    return () => data.subscription.unsubscribe();
  },

  async getToken() {
    const { data } = await getSupabase().auth.getSession();
    return data.session?.access_token ?? null;
  },

  async sendCode(email) {
    const { error } = await getSupabase().auth.signInWithOtp({ email });
    if (error) throw toProblem(error);
  },

  async verifyCode(email, code) {
    const { error } = await getSupabase().auth.verifyOtp({ email, token: code, type: 'email' });
    if (error) throw toProblem(error);
  },

  async hasGoogle() {
    const response = await fetch(`${env.supabaseUrl}/auth/v1/settings`, {
      headers: { apikey: env.supabaseKey },
    });
    if (!response.ok) return false;
    const settings = (await response.json()) as { external?: { google?: boolean } };
    return settings.external?.google === true;
  },

  async signInWithGoogle() {
    const supabase = getSupabase();
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: redirectUrl(), skipBrowserRedirect: true },
    });
    if (error) throw toProblem(error);
    const result = await WebBrowser.openAuthSessionAsync(data.url, redirectUrl());
    if (result.type !== 'success') return false;
    const code = /[?&]code=([^&#]+)/.exec(result.url)?.[1];
    // Google and Supabase report a refusal in the address instead of a code.
    if (!code) throw new AuthProblem('unknown', 'The sign-in returned without a code.');
    const exchange = await supabase.auth.exchangeCodeForSession(decodeURIComponent(code));
    if (exchange.error) throw toProblem(exchange.error);
    return true;
  },

  async signOut() {
    // "local" leaves the user's other devices alone. Supabase forgets the session on this device
    // even if its server cannot be reached.
    await getSupabase().auth.signOut({ scope: 'local' });
  },
};
