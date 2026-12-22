/**
 * @file deleteAccount.test.tsx
 * @description Deleting the account: the whole way with the mock server, and every answer that
 *   can go wrong.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-22
 * @module __tests__/deleteAccount
 */
import { onlineManager } from '@tanstack/react-query';
import { act, screen, userEvent } from '@testing-library/react-native';
import { Image } from 'expo-image';
import { renderRouter } from 'expo-router/testing-library';

import { useRecents } from '@/features/search';
import { api, ApiError } from '@/lib/api';
import { auth, MOCK_CODE } from '@/lib/auth';
import { setLanguage } from '@/lib/i18n';
import { transaction } from '@/lib/offline';
import { storage } from '@/lib/storage';
import { useSession } from '@/stores/session';
import { useTripDraft } from '@/stores/tripDraft';
import { readDevice, resetDevice, signInToEmptyAccount, TEST_USER } from '@/testing';

import { files } from '../../__mocks__/expo-file-system';

const EMPTY_DATABASE = JSON.stringify([[], [], [], [], [], []]);

const press = async (name: string | RegExp) =>
  userEvent.press(await screen.findByRole('button', { name }));

beforeEach(async () => {
  await signInToEmptyAccount();
  jest.spyOn(Image, 'clearDiskCache').mockResolvedValue(true);
  jest.spyOn(Image, 'clearMemoryCache').mockResolvedValue(true);
});

afterEach(async () => {
  jest.restoreAllMocks();
  await act(async () => {
    onlineManager.setOnline(true);
    setLanguage('en');
  });
  await resetDevice();
});

/** The button of the question, which lies above the one that opened it. */
async function confirm() {
  const button = (await screen.findAllByRole('button', { name: 'Delete my account' })).at(-1);
  if (button) await userEvent.press(button);
}

/** Opens the screen and goes on to the second step. */
async function openCodeStep() {
  await renderRouter('./app', { initialUrl: '/delete-account' });
  await press('Send code');
  return screen.findByLabelText('Code');
}

async function deleteWith(code: string) {
  await userEvent.type(await openCodeStep(), code);
  await press('Delete my account');
  expect(await screen.findByText('Delete your account for good?')).toBeOnTheScreen();
  await confirm();
}

test('the account, the data on the server and the data on the device are deleted', async () => {
  const { data: trip } = await api.POST('/v1/trips', {
    params: { header: { 'idempotency-key': 'key-1' } },
    body: { title: 'Secret trip', travel_mode: 'DRIVE', is_public: false, stops: [] },
  });
  expect(trip?.title).toBe('Secret trip');
  await transaction(async (database) => {
    await database.runAsync(
      `insert into packs (region_id, name, version, places_count, saved_at)
       values ('kandy', 'Kandy', 1, 0, '2026-12-17')`,
    );
    await database.runAsync(
      `insert into favorites (user_id, place_id, saved_at) values (?, 'p1', '2026-12-17')`,
      [TEST_USER],
    );
    await database.runAsync(`insert into last_explore (user_id, content) values (?, '{}')`, [
      TEST_USER,
    ]);
  });
  files.add('file:///documents/packs/kandy/1/p1-0.jpg');
  useRecents.getState().add({ type: 'query', text: 'secret beach' });
  useTripDraft.getState().addStop({
    name: 'Ella',
    position: { lat: 6.87, lng: 81.05 },
    placeId: null,
  });
  storage.setItem('mock-profile-name', 'Nimal');
  setLanguage('en');

  await renderRouter('./app', { initialUrl: '/profile' });
  await press(/^Delete account/);
  expect(screen).toHavePathname('/delete-account');
  expect(await screen.findByText('Your saved trips and places')).toBeOnTheScreen();
  await press('Send code');
  await userEvent.type(await screen.findByLabelText('Code'), MOCK_CODE);
  // Typing the last digit is not enough here, unlike when signing in.
  expect(useSession.getState().status).toBe('member');
  await press('Delete my account');
  await confirm();

  expect(await screen.findByText('Your account is deleted')).toBeOnTheScreen();
  expect(useSession.getState().status).toBe('guest');
  expect(await readDevice()).toBe(EMPTY_DATABASE);
  expect([...files]).toEqual([]);
  expect(useRecents.getState().items).toEqual([]);
  expect(useTripDraft.getState().stops).toEqual([]);
  expect(storage.getItem('mock-profile-name')).toBeNull();
  expect(storage.getItem('mock-user')).toBeNull();
  // The language and the shown intro belong to the device.
  expect(storage.getItem('language')).toBe('en');
  expect(storage.getItem('intro-seen')).toBe('yes');
  expect(Image.clearDiskCache).toHaveBeenCalled();

  await press('To the start screen');
  expect(await screen.findByText('Explore Sri Lanka')).toBeOnTheScreen();
  expect(screen).toHavePathname('/');

  // The same address starts again with an empty account.
  await act(async () => auth.verifyCode('traveller@example.com', MOCK_CODE));
  const { data } = await api.GET('/v1/trips');
  expect(data?.trips).toEqual([]);
});

test('a wrong code deletes nothing and is explained until the code changes', async () => {
  await deleteWith('999999');
  expect(await screen.findByText('This code is wrong or too old.')).toBeOnTheScreen();
  expect(useSession.getState().status).toBe('member');
  await userEvent.clear(screen.getByLabelText('Code'));
  expect(screen.queryByText('This code is wrong or too old.')).toBeNull();
  expect(screen.getByRole('button', { name: 'Delete my account' })).toBeDisabled();
});

test('nothing is sent if the question is answered with no', async () => {
  const remove = jest.spyOn(api, 'DELETE');
  await userEvent.type(await openCodeStep(), MOCK_CODE);
  await press('Delete my account');
  await press('Cancel');
  expect(remove).not.toHaveBeenCalled();
});

const failure = (type: string, status: number, retryAfterS?: number) =>
  new ApiError({ type, status, detail: type, retryAfterS });

test.each([
  ['a lost connection', failure('network', 0), 'No answer. Check your connection and try again.'],
  [
    'too many tries',
    failure('rate_limited', 429, 1750),
    'Too many tries. Please try again in 30 min.',
  ],
  [
    'a busy service',
    failure('storage_unavailable', 503),
    'This does not work right now. Please ask for a new code in a moment.',
  ],
  [
    'an ended session',
    failure('unauthorized', 401),
    'Your sign-in has ended. Please sign out and sign in again.',
  ],
  ['a mistake of ours', new Error('bug'), 'That did not work. Please ask for a new code.'],
])('%s is explained, and the user stays signed in', async (_, error, text) => {
  const remove = jest.spyOn(api, 'DELETE').mockRejectedValue(error);
  await deleteWith(MOCK_CODE);
  expect(await screen.findByText(text)).toBeOnTheScreen();
  expect(remove).toHaveBeenCalledTimes(1);
  expect(useSession.getState().status).toBe('member');
});

test('a code that cannot be sent is explained on the first step', async () => {
  jest.spyOn(api, 'POST').mockRejectedValue(failure('rate_limited', 429, 3600));
  await renderRouter('./app', { initialUrl: '/delete-account' });
  await press('Send code');
  expect(await screen.findByText('Too many tries. Please try again in 60 min.')).toBeOnTheScreen();
  expect(screen.queryByLabelText('Code')).toBeNull();
});

test('the screen works after a step on the device has failed', async () => {
  jest.mocked(Image.clearMemoryCache).mockRejectedValue(new Error('no cache'));
  await deleteWith(MOCK_CODE);
  expect(await screen.findByText('Your account is deleted')).toBeOnTheScreen();
  expect(Image.clearDiskCache).toHaveBeenCalled();
});

test('without a connection the button is disabled and the reason is shown', async () => {
  await renderRouter('./app', { initialUrl: '/delete-account' });
  expect(await screen.findByRole('button', { name: 'Send code' })).toBeEnabled();
  await act(async () => onlineManager.setOnline(false));
  expect(screen.getByText(/^This needs an internet connection/)).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Send code' })).toBeDisabled();
});

test('the settings of guests have no account to delete', async () => {
  await act(async () => auth.signOut());
  await renderRouter('./app', { initialUrl: '/profile' });
  expect(await screen.findByText('Settings')).toBeOnTheScreen();
  expect(screen.queryByRole('button', { name: /^Delete account/ })).toBeNull();
});

test('guests who open the screen are asked to sign in', async () => {
  await act(async () => auth.signOut());
  await renderRouter('./app', { initialUrl: '/delete-account' });
  expect(await screen.findByText('Sign in to delete your account.')).toBeOnTheScreen();
  expect(screen.queryByRole('button', { name: 'Send code' })).toBeNull();
});
