/**
 * @file profile.test.tsx
 * @description Choice of the language on the Profile tab, in mock mode.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module __tests__/profile
 */
import { act, screen, userEvent } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';

import { i18n, setLanguage } from '@/lib/i18n';
import { storage } from '@/lib/storage';
import { resetDevice } from '@/testing';

afterEach(async () => {
  await act(async () => setLanguage('en'));
  await resetDevice();
});

test('a guest changes the language, and the choice is remembered', async () => {
  await renderRouter('./app', { initialUrl: '/profile' });
  expect(await screen.findByRole('radio', { name: 'English' })).toBeChecked();

  await userEvent.press(screen.getByRole('radio', { name: 'සිංහල' }));
  expect(await screen.findByRole('header', { name: i18n.t('profile.title') })).toBeOnTheScreen();
  expect(i18n.t('profile.title')).not.toBe('Profile');
  expect(screen.getByRole('radio', { name: 'සිංහල' })).toBeChecked();
  expect(storage.getItem('language')).toBe('si');

  await userEvent.press(screen.getByRole('radio', { name: 'தமிழ்' }));
  expect(storage.getItem('language')).toBe('ta');
});

test('the remembered language is used at the next start', () => {
  storage.setItem('language', 'ta');
  jest.isolateModules(() => {
    const { i18n: restarted } = jest.requireActual<typeof import('@/lib/i18n')>('@/lib/i18n');
    expect(restarted.language).toBe('ta');
  });
});
