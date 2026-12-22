/**
 * @file auth.test.tsx
 * @description Sign-in and the parts of the app that need it, in mock mode.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-22
 * @module __tests__/auth
 */
import { act, screen, userEvent } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';

import { auth, AuthProblem, MOCK_CODE } from '@/lib/auth';
import { storage } from '@/lib/storage';

import { redirectSystemPath } from '../../app/+native-intent';

const press = async (name: string | RegExp) =>
  userEvent.press(await screen.findByRole('button', { name }));
const field = (label: string) => screen.findByLabelText(label);

afterEach(async () => {
  jest.restoreAllMocks();
  await act(async () => auth.signOut());
  await storage.removeItem('mock-profile-name');
});

async function signIn(initialUrl: string) {
  await renderRouter('./app', { initialUrl });
  await press('Sign in');
  await userEvent.type(await field('Email address'), 'nimal@example.com');
  await press('Send code');
  // The sixth digit is enough.
  await userEvent.type(await field('Code'), MOCK_CODE);
}

test('a guest signs in with a code, gets a greeting and signs out', async () => {
  await signIn('/profile');
  expect(await screen.findByText('nimal@example.com')).toBeOnTheScreen();
  expect(screen).toHavePathname('/profile');

  await press('Add your name');
  await userEvent.type(await field('Your name'), 'Nimal Perera');
  await press('Save');
  expect(await screen.findByText('Nimal Perera')).toBeOnTheScreen();

  await userEvent.press(screen.getByRole('tab', { name: 'Home' }));
  expect(await screen.findByText('Hi, Nimal Perera')).toBeOnTheScreen();
  await press('Open profile');
  await press('Sign out');
  expect(await screen.findByText('You are not signed in')).toBeOnTheScreen();
});

test.each([
  ['/trips', 'Keep your trips', 'No trips yet'],
  ['/saved', 'Keep your favourite places', 'Nothing saved yet'],
])('%s invites guests to sign in', async (path, invitation, content) => {
  await signIn(path);
  expect(await screen.findByText(content)).toBeOnTheScreen();
  expect(screen.queryByText(invitation)).toBeNull();
});

test('guests can still plan a trip', async () => {
  await renderRouter('./app', { initialUrl: '/trips' });
  expect(await screen.findByText('Keep your trips')).toBeOnTheScreen();
  await press('Plan a trip');
  expect(screen).toHavePathname('/trip');
});

test('a typing mistake in the address is found before anything is sent', async () => {
  const send = jest.spyOn(auth, 'sendCode');
  await renderRouter('./app', { initialUrl: '/sign-in' });
  await userEvent.type(await field('Email address'), 'nimal');
  await press('Send code');
  expect(await screen.findByText('Please check the email address.')).toBeOnTheScreen();
  expect(send).not.toHaveBeenCalled();
});

test('a wrong code is explained, and the address can be changed', async () => {
  await renderRouter('./app', { initialUrl: '/sign-in' });
  await userEvent.type(await field('Email address'), ' nimal@example.com ');
  await press('Send code');
  expect(await screen.findByText('We sent a 6-digit code to nimal@example.com.')).toBeOnTheScreen();
  await userEvent.type(await field('Code'), '999999');
  expect(await screen.findByText('This code is wrong or too old.')).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: /^New code in \d+ s$/ })).toBeDisabled();
  await press('Change email address');
  expect(await field('Email address')).toBeOnTheScreen();
});

test('Google signs in, and a failure there is explained', async () => {
  const google = jest.spyOn(auth, 'signInWithGoogle');
  google.mockRejectedValueOnce(new AuthProblem('network', 'offline'));
  await renderRouter('./app', { initialUrl: '/sign-in' });
  await press('Continue with Google');
  expect(await screen.findByText('No connection. Please try again.')).toBeOnTheScreen();
  await press('Continue with Google');
  expect(await screen.findByText('Explore Sri Lanka')).toBeOnTheScreen();
});

test('a name that cannot be saved keeps the panel open', async () => {
  const profile = jest.requireActual('@/features/profile/repository');
  await signIn('/profile');
  await press('Add your name');
  jest.spyOn(profile, 'saveName').mockRejectedValue(new Error('refused'));
  await userEvent.type(await field('Your name'), 'Nimal');
  await press('Save');
  expect(await screen.findByText(/could not be saved/)).toBeOnTheScreen();
});

test('the link back from Google never opens a screen by itself', () => {
  const open = (path: string, initial: boolean) => redirectSystemPath({ path, initial });
  expect(open('serisara://auth?code=abc', false)).toBeNull();
  expect(open('serisara://auth?code=abc', true)).toBe('/sign-in');
  expect(open('serisara://places/authentic', false)).toBe('serisara://places/authentic');
  expect(open('serisara://author', false)).toBe('serisara://author');
});
