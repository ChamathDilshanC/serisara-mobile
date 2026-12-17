/**
 * @file live.test.ts
 * @description The real Supabase client against a made-up server.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module lib/auth/__tests__/live
 */
import * as WebBrowser from 'expo-web-browser';

import { secureStorage } from '@/lib/secureStorage';
import { getSupabase, SESSION_KEY } from '@/lib/supabase';

import { liveAuth } from '../live';
import type { AuthUser } from '../types';

jest.mock('@/lib/env', () => ({
  env: {
    apiMode: 'live',
    apiUrl: 'http://api.test',
    supabaseUrl: 'http://supabase.test',
    supabaseKey: 'publishable',
  },
}));

const USER = { id: '4110b11d-5912-41da-a3af-25b5337107c2', email: 'nimal@example.com' };
const openBrowser = jest.mocked(WebBrowser.openAuthSessionAsync);

const part = (value: object) => btoa(JSON.stringify(value)).replace(/=+$/, '');
const session = (livesForS = 3600) => {
  const expires = Math.floor(Date.now() / 1000) + livesForS;
  return {
    access_token: `${part({ alg: 'ES256' })}.${part({ sub: USER.id, exp: expires })}.c2ln`,
    refresh_token: 'refresh',
    token_type: 'bearer',
    expires_in: livesForS,
    expires_at: expires,
    user: USER,
  };
};

interface Answer {
  status: number;
  body: object;
}
/** Answers per path. A path without one fails like a lost connection. */
let answers: Record<string, Answer> = {};
const server = jest.fn(async (input: RequestInfo | URL, _init?: RequestInit) => {
  const answer = answers[new URL(String(input)).pathname];
  if (!answer) throw new TypeError('Network request failed');
  return new Response(JSON.stringify(answer.body), { status: answer.status });
});

beforeAll(() => {
  jest.spyOn(globalThis, 'fetch').mockImplementation(server);
  jest.spyOn(console, 'warn').mockImplementation(() => undefined);
});

beforeEach(async () => {
  answers = { '/auth/v1/logout': { status: 204, body: {} } };
  await liveAuth.signOut();
  server.mockClear();
});

afterAll(() => getSupabase().auth.stopAutoRefresh());

/** The first report of a new listener. */
const firstUser = () =>
  new Promise<AuthUser | null>((resolve) => {
    const stop = liveAuth.watch((user) => {
      resolve(user);
      setTimeout(() => stop(), 0);
    });
  });

test('a correct code signs in, and signing out forgets the session without a connection', async () => {
  answers['/auth/v1/otp'] = { status: 200, body: {} };
  answers['/auth/v1/verify'] = { status: 200, body: session() };
  expect(await firstUser()).toBeNull();
  await liveAuth.sendCode(USER.email);
  await liveAuth.verifyCode(USER.email, '123456');
  expect(await firstUser()).toEqual(USER);
  expect(await liveAuth.getToken()).toMatch(/^ey/);

  answers = {};
  await liveAuth.signOut();
  expect(await liveAuth.getToken()).toBeNull();
  expect(await secureStorage.getItem(SESSION_KEY)).toBeNull();
});

test.each([
  ['wrongCode', { status: 403, body: { error_code: 'otp_expired', msg: 'Expired' } }],
  ['rateLimited', { status: 429, body: { error_code: 'over_request_rate_limit', msg: 'Slow' } }],
  ['invalidEmail', { status: 400, body: { error_code: 'email_address_invalid', msg: 'Bad' } }],
  ['unavailable', { status: 503, body: {} }],
  ['unknown', { status: 400, body: { error_code: 'something_new', msg: 'New' } }],
  ['network', null],
])('a refusal becomes the problem %s', async (kind, answer) => {
  if (answer) answers['/auth/v1/verify'] = answer;
  await expect(liveAuth.verifyCode(USER.email, '123456')).rejects.toMatchObject({ kind });
});

test('a session whose token ran out without a connection still belongs to its user', async () => {
  await secureStorage.setItem(SESSION_KEY, JSON.stringify(session(-10)));
  answers = {};
  expect(await firstUser()).toEqual(USER);
  expect(await liveAuth.getToken()).toBeNull();
});

test('a broken stored session is nobody', async () => {
  await secureStorage.setItem(SESSION_KEY, '{');
  expect(await firstUser()).toBeNull();
});

describe('Google', () => {
  test('is offered only if the project has it', async () => {
    expect(await liveAuth.hasGoogle().catch(() => 'failed')).toBe('failed');
    answers['/auth/v1/settings'] = { status: 500, body: {} };
    expect(await liveAuth.hasGoogle()).toBe(false);
    answers['/auth/v1/settings'] = { status: 200, body: { external: { google: true } } };
    expect(await liveAuth.hasGoogle()).toBe(true);
  });

  test('returns to the app with a code that is exchanged together with a secret', async () => {
    answers['/auth/v1/token'] = { status: 200, body: session() };
    openBrowser.mockResolvedValue({ type: 'success', url: 'serisara://auth?code=abc%2Fd' });
    expect(await liveAuth.signInWithGoogle()).toBe(true);

    const [address, back] = openBrowser.mock.calls[0] ?? [];
    const query = new URL(address ?? '').searchParams;
    expect(back).toBe('serisara://auth');
    expect(query.get('redirect_to')).toBe('serisara://auth');
    expect(query.get('code_challenge_method')).toBe('s256');
    const sent = JSON.parse(String(server.mock.lastCall?.[1]?.body));
    expect(sent).toMatchObject({ auth_code: 'abc/d' });
    expect(sent.code_verifier.length).toBeGreaterThan(40);
  });

  test('closing the window is no problem, a refusal is one', async () => {
    openBrowser.mockResolvedValueOnce({ type: 'cancel' } as WebBrowser.WebBrowserAuthSessionResult);
    expect(await liveAuth.signInWithGoogle()).toBe(false);
    openBrowser.mockResolvedValueOnce({
      type: 'success',
      url: 'serisara://auth?error=access_denied',
    });
    await expect(liveAuth.signInWithGoogle()).rejects.toMatchObject({ kind: 'unknown' });
  });
});
