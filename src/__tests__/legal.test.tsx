/**
 * @file legal.test.tsx
 * @description Links to the terms of use and the privacy policy, at sign-in and on the Profile
 *   tab.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-21
 * @module __tests__/legal
 */
import { act, screen, userEvent } from '@testing-library/react-native';
import * as WebBrowser from 'expo-web-browser';
import { renderRouter } from 'expo-router/testing-library';
import { Linking } from 'react-native';

import { env } from '@/lib/env';
import { setLanguage } from '@/lib/i18n';
import { resetDevice } from '@/testing';

const openPage = jest.mocked(WebBrowser.openBrowserAsync);
const NO_SERVER = 'The demo has no server, so this page cannot be opened here.';

beforeEach(() => {
  env.apiUrl = 'https://api.test';
  openPage.mockResolvedValue({ type: WebBrowser.WebBrowserResultType.CANCEL });
});

afterEach(async () => {
  env.apiUrl = '';
  jest.restoreAllMocks();
  await act(async () => setLanguage('en'));
  await resetDevice();
});

// Jest does not read app.config.ts.
jest.mock('expo-constants', () => ({
  ...jest.requireActual<object>('expo-constants'),
  __esModule: true,
  default: { expoConfig: { version: '0.1.0' } },
}));

test('people see what they agree to before they sign in', async () => {
  await renderRouter('./app', { initialUrl: '/sign-in' });
  expect(await screen.findByText(/^By continuing you agree to the Terms of Use/)).toBeOnTheScreen();
  await userEvent.press(screen.getByRole('link', { name: 'Terms of Use' }));
  expect(openPage).toHaveBeenLastCalledWith('https://api.test/legal/terms?lang=en');
  await userEvent.press(screen.getByRole('link', { name: 'Privacy Policy' }));
  expect(openPage).toHaveBeenLastCalledWith('https://api.test/legal/privacy?lang=en');
});

test('the Profile tab opens both pages in the language of the app', async () => {
  await act(async () => setLanguage('ta'));
  await renderRouter('./app', { initialUrl: '/profile' });
  await userEvent.press(await screen.findByRole('button', { name: 'தனியுரிமைக் கொள்கை' }));
  expect(openPage).toHaveBeenLastCalledWith('https://api.test/legal/privacy?lang=ta');
});

test('without a browser for apps, the one of the phone opens', async () => {
  const openOutside = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  openPage.mockRejectedValue(new Error('no browser'));
  await renderRouter('./app', { initialUrl: '/profile' });
  await userEvent.press(await screen.findByRole('button', { name: 'Terms of Use' }));
  expect(openOutside).toHaveBeenCalledWith('https://api.test/legal/terms?lang=en');
});

test('without any browser a text explains it', async () => {
  jest.spyOn(Linking, 'openURL').mockRejectedValue(new Error('Unable to open'));
  openPage.mockRejectedValue(new Error('no browser'));
  await renderRouter('./app', { initialUrl: '/profile' });
  await userEvent.press(await screen.findByRole('button', { name: 'Terms of Use' }));
  expect(await screen.findByText(/^This could not be opened/)).toBeOnTheScreen();
});

test('the demo without a server says why nothing opens, and shows its version', async () => {
  env.apiUrl = '';
  await renderRouter('./app', { initialUrl: '/profile' });
  expect(await screen.findByText('Version 0.1.0, demo mode')).toBeOnTheScreen();
  await userEvent.press(screen.getByRole('button', { name: 'Terms of Use' }));
  expect(screen.getByText(NO_SERVER)).toBeOnTheScreen();
  expect(openPage).not.toHaveBeenCalled();
});
