/**
 * @file intro.test.tsx
 * @description The intro at the first start and from Profile, in mock mode.
 * @author ChamathDilshanC
 * @created 2026-12-22
 * @lastModified 2026-12-22
 * @module __tests__/intro
 */
import { act, screen, userEvent } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import { AccessibilityInfo, Animated, type LayoutChangeEvent, type ViewProps } from 'react-native';

import { INTRO_KEY } from '@/features/onboarding';
import { i18n, setLanguage } from '@/lib/i18n';
import { storage } from '@/lib/storage';
import { resetDevice, signInForTest } from '@/testing';

const TITLES = [
  'Discover what is around you',
  'Plan the day, stop by stop',
  'Ready for every road',
] as const;

beforeEach(() => storage.removeItem(INTRO_KEY));

afterEach(async () => {
  storage.setItem(INTRO_KEY, 'yes');
  jest.restoreAllMocks();
  await act(async () => setLanguage('en'));
  await resetDevice();
});

/** Pages out of view are hidden from screen readers, so only the current title is found. */
const title = (name: string) => screen.findByRole('header', { name });
const next = () => userEvent.press(screen.getByRole('button', { name: 'Next' }));

/**
 * Pictures appear once their frame knows its size, which tests have to tell it. `fireEvent` fires
 * nothing inside views hidden from screen readers, so the handler is called directly.
 */
function measureScenes() {
  for (const scene of screen.getAllByTestId('scene', { includeHiddenElements: true })) {
    (scene.props as ViewProps).onLayout?.({
      nativeEvent: { layout: { x: 0, y: 0, width: 342, height: 400 } },
    } as LayoutChangeEvent);
  }
}

test('the first start shows three pages, ends at sign-in and is not shown again', async () => {
  await renderRouter('./app', { initialUrl: '/' });
  expect(await title(TITLES[0])).toBeOnTheScreen();
  expect(screen).toHavePathname('/intro');
  expect(screen.getByLabelText('Page 1 of 3')).toBeOnTheScreen();
  expect(screen.queryByRole('header', { name: TITLES[1] })).toBeNull();

  await next();
  expect(await title(TITLES[1])).toBeOnTheScreen();
  expect(screen.getByLabelText('Page 2 of 3')).toBeOnTheScreen();
  await next();
  expect(await title(TITLES[2])).toBeOnTheScreen();
  expect(screen.queryByRole('button', { name: 'Skip' })).toBeNull();
  expect(storage.getItem(INTRO_KEY)).toBeNull();

  await userEvent.press(screen.getByRole('button', { name: 'Get started' }));
  expect(await screen.findByRole('header', { name: 'Welcome, traveller' })).toBeOnTheScreen();
  expect(storage.getItem(INTRO_KEY)).toBe('yes');

  // Without an account, back leads to the app, which now starts at home.
  await userEvent.press(screen.getByRole('button', { name: 'Back' }));
  expect(screen).toHavePathname('/');
  expect(screen.queryByRole('header', { name: TITLES[0] })).toBeNull();
});

test('Skip ends the intro on any page but the last', async () => {
  await renderRouter('./app', { initialUrl: '/' });
  await title(TITLES[0]);
  await userEvent.press(screen.getByRole('button', { name: 'Skip' }));
  expect(await screen.findByRole('header', { name: 'Welcome, traveller' })).toBeOnTheScreen();
  expect(storage.getItem(INTRO_KEY)).toBe('yes');
});

test('a link into the app opens its screen without the intro', async () => {
  await renderRouter('./app', { initialUrl: '/search' });
  expect(screen).toHavePathname('/search');
  expect(screen.queryByRole('header', { name: TITLES[0] })).toBeNull();
});

test('the last page changes the language at once', async () => {
  await renderRouter('./app', { initialUrl: '/intro' });
  await next();
  await next();
  await userEvent.press(screen.getByRole('radio', { name: 'தமிழ்' }));
  expect(await title(i18n.t('intro.ready.title'))).toBeOnTheScreen();
  expect(i18n.language).toBe('ta');
  expect(screen.getByRole('button', { name: i18n.t('intro.start') })).toBeOnTheScreen();
  expect(storage.getItem('language')).toBe('ta');
});

test('Profile shows the intro again and returns there when signed in', async () => {
  storage.setItem(INTRO_KEY, 'yes');
  await signInForTest();
  await renderRouter('./app', { initialUrl: '/profile' });
  await userEvent.press(await screen.findByRole('button', { name: /^Show the intro again/ }));
  expect(await title(TITLES[0])).toBeOnTheScreen();
  await userEvent.press(screen.getByRole('button', { name: 'Skip' }));
  expect(await screen.findByRole('header', { name: 'Profile' })).toBeOnTheScreen();
  expect(screen).toHavePathname('/profile');
});

test('screen readers hear the title of the new page', async () => {
  const announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility');
  await renderRouter('./app', { initialUrl: '/intro' });
  await title(TITLES[0]);
  expect(announce).not.toHaveBeenCalled();
  await next();
  expect(announce).toHaveBeenLastCalledWith(TITLES[1]);
});

test('the pictures move on the page in view only', async () => {
  const loop = jest.spyOn(Animated, 'loop');
  await renderRouter('./app', { initialUrl: '/intro' });
  await title(TITLES[0]);
  await act(async () => measureScenes());
  expect(screen.getByText('Temple of the Tooth', { includeHiddenElements: true })).toBeTruthy();
  expect(screen.getByText('Nine Arch Bridge', { includeHiddenElements: true })).toBeTruthy();
  // The ring and the two cards of the first page.
  expect(loop).toHaveBeenCalledTimes(3);
  await next();
  // The car of the second page.
  expect(loop).toHaveBeenCalledTimes(4);
});

test('the pictures stand still with reduced motion', async () => {
  jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true);
  const loop = jest.spyOn(Animated, 'loop');
  await renderRouter('./app', { initialUrl: '/intro' });
  await title(TITLES[0]);
  await act(async () => measureScenes());
  await next();
  await next();
  expect(await title(TITLES[2])).toBeOnTheScreen();
  expect(loop).not.toHaveBeenCalled();
});
