/**
 * @file home.test.tsx
 * @description The home screen inside the real app, in mock mode.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module __tests__/home
 */
import { screen, userEvent, waitFor } from '@testing-library/react-native';
import * as Location from 'expo-location';
import { renderRouter } from 'expo-router/testing-library';

import { ApiError, api } from '@/lib/api';
import { resetDevice, signInForTest } from '@/testing';

const permission = jest.mocked(Location.getForegroundPermissionsAsync);
const request = jest.mocked(Location.requestForegroundPermissionsAsync);
const lastKnown = jest.mocked(Location.getLastKnownPositionAsync);

const answer = (granted: boolean, canAskAgain = true) =>
  ({ granted, canAskAgain }) as Location.LocationPermissionResponse;
const at = (latitude: number, longitude: number) =>
  ({ coords: { latitude, longitude } }) as Location.LocationObject;

const press = async (role: string, name: string) =>
  userEvent.press(screen.getByRole(role, { name }));

beforeEach(() => permission.mockResolvedValue(answer(false)));
afterEach(async () => {
  jest.restoreAllMocks();
  await resetDevice();
});

test('without permission it shows places around Kandy and does not ask by itself', async () => {
  await renderRouter('./app');
  expect(
    await screen.findByRole('button', { name: /^Temple of the Tooth, Kandy/ }),
  ).toBeOnTheScreen();
  expect(screen.getByText('Showing places around Kandy.')).toBeOnTheScreen();
  expect(request).not.toHaveBeenCalled();
});

test('with permission it shows places around the user', async () => {
  const get = jest.spyOn(api, 'GET');
  await renderRouter('./app');
  request.mockImplementation(async () => {
    permission.mockResolvedValue(answer(true));
    lastKnown.mockResolvedValue(at(6.87312, 81.04899));
    return answer(true);
  });
  await userEvent.press(await screen.findByRole('button', { name: 'Use my location' }));
  expect(await screen.findByRole('button', { name: /^Ella Rock/ })).toBeOnTheScreen();
  expect(screen.queryByText('Showing places around Kandy.')).toBeNull();
  // Rounded to about 100 metres.
  expect(get.mock.lastCall?.[1]).toMatchObject({ params: { query: { lat: 6.873, lng: 81.049 } } });
});

test('outside Sri Lanka it explains why Kandy is shown', async () => {
  permission.mockResolvedValue(answer(true));
  lastKnown.mockResolvedValue(at(51.5, -0.12));
  await renderRouter('./app');
  expect(await screen.findByText(/You are not in Sri Lanka/)).toBeOnTheScreen();
  expect(screen.queryByRole('button', { name: 'Use my location' })).toBeNull();
});

test('after a final refusal it points to the settings', async () => {
  permission.mockResolvedValue(answer(false, false));
  await renderRouter('./app');
  expect(
    await screen.findByRole('button', { name: 'Allow location in settings' }),
  ).toBeOnTheScreen();
});

test('the chips change the places and the title', async () => {
  await renderRouter('./app');
  await screen.findByRole('button', { name: /^Temple of the Tooth/ });
  await press('radio', 'Hidden gems');
  expect(screen.getByRole('header', { name: 'Hidden gems' })).toBeOnTheScreen();
  await waitFor(() => expect(screen.queryByRole('button', { name: /^Temple/ })).toBeNull());
  expect(screen.getByRole('radio', { name: 'Hidden gems', checked: true })).toBeOnTheScreen();
});

test('a place can be saved with the heart', async () => {
  await signInForTest();
  await renderRouter('./app');
  // The heart is on the open face of the card.
  await userEvent.press(
    await screen.findByRole('button', { name: /^Temple of the Tooth/, expanded: false }),
  );
  await press('switch', 'Save Temple of the Tooth');
  expect(
    await screen.findByRole('switch', { name: 'Save Temple of the Tooth', checked: true }),
  ).toBeOnTheScreen();
});

test('a failure can be retried', async () => {
  // Home also asks for the weather. Only the places fail, once.
  const real = api.GET.bind(api);
  let hasFailed = false;
  const get = jest.spyOn(api, 'GET').mockImplementation(((path: string, ...rest: unknown[]) => {
    if (path === '/v1/discover/nearby' && !hasFailed) {
      hasFailed = true;
      return Promise.reject(new ApiError({ type: 'internal_error', status: 500, detail: '' }));
    }
    return (real as (...args: unknown[]) => unknown)(path, ...rest);
  }) as typeof api.GET);
  await renderRouter('./app');
  await userEvent.press(await screen.findByRole('button', { name: 'Try again' }));
  expect(await screen.findByRole('button', { name: /^Temple of the Tooth/ })).toBeOnTheScreen();
  const places = get.mock.calls.filter((call) => (call as unknown[])[0] === '/v1/discover/nearby');
  expect(places).toHaveLength(2);
});

test('an area without places says so', async () => {
  permission.mockResolvedValue(answer(true));
  lastKnown.mockResolvedValue(at(9.661, 80.025));
  await renderRouter('./app');
  expect(await screen.findByText('No places here yet')).toBeOnTheScreen();
});

test('the tabs lead to the other screens', async () => {
  await renderRouter('./app');
  expect(await screen.findByRole('tab', { name: 'Home', selected: true })).toBeOnTheScreen();
  for (const [tab, text] of [
    ['Trips', 'Keep your trips'],
    ['Saved', 'Keep your favourite places'],
    ['Profile', 'You are not signed in'],
  ] as const) {
    await press('tab', tab);
    expect(await screen.findByText(text)).toBeOnTheScreen();
  }
});
