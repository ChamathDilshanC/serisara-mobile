/**
 * @file place.test.tsx
 * @description The details screens inside the real app, in mock mode.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module __tests__/place
 */
import { screen, userEvent } from '@testing-library/react-native';
import * as Location from 'expo-location';
import { renderRouter } from 'expo-router/testing-library';
import { Linking } from 'react-native';

import { api } from '@/lib/api';
import { PLACES } from '@/lib/api/mock/places';
import { MAX_STOPS, useTripDraft } from '@/stores/tripDraft';
import { signInForTest } from '@/testing';

const ID = PLACES[0]?.id ?? '';
const open = (initialUrl: string) => renderRouter('./app', { initialUrl });
const press = async (role: string, name: string) =>
  userEvent.press(await screen.findByRole(role, { name }));

beforeEach(async () => {
  await signInForTest();
  useTripDraft.setState({ stops: [] });
});
afterEach(() => jest.restoreAllMocks());

test('shows name, facts and a long text that can be opened', async () => {
  await open(`/places/${ID}`);
  expect(await screen.findByRole('header', { name: 'Diyaluma Falls' })).toBeOnTheScreen();
  for (const label of ['Suggested visit time 3 h', 'Category Waterfall', 'Rating 4.8 of 5']) {
    expect(screen.getByLabelText(label)).toBeOnTheScreen();
  }
  await press('button', 'Read more');
  expect(screen.getByRole('button', { name: 'Read less' })).toBeOnTheScreen();
  // The position is unknown, so no distance is invented.
  expect(screen.queryByText('Distance')).toBeNull();
});

test('the photo names its author and licence and links to its page', async () => {
  const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue();
  await open(`/places/${ID}`);
  await press('link', 'Photo: Dilu753 · CC BY-SA 4.0');
  expect(openURL).toHaveBeenCalledWith(
    'https://commons.wikimedia.org/wiki/File:Diyaluma_Sri_Lanka.jpg',
  );
});

test('shows the distance from the user', async () => {
  jest
    .mocked(Location.getForegroundPermissionsAsync)
    .mockResolvedValueOnce({ granted: true } as Location.LocationPermissionResponse);
  jest
    .mocked(Location.getLastKnownPositionAsync)
    .mockResolvedValueOnce({ coords: { latitude: 6.857, longitude: 81.047 } } as never);
  await open(`/places/${ID}`);
  expect(await screen.findByText('14 km from you')).toBeOnTheScreen();
});

test('has facts and tips behind tabs', async () => {
  await open(`/places/${ID}`);
  await press('tab', 'Details');
  expect(screen.getByText('6.7330, 81.0320')).toBeOnTheScreen();
  expect(screen.getByText('36')).toBeOnTheScreen();
  await press('tab', 'Tips');
  expect(screen.getByText(/Start before 8/)).toBeOnTheScreen();
  expect(screen.getByRole('tab', { name: 'Tips', selected: true })).toBeOnTheScreen();
});

test('can be saved', async () => {
  await open(`/places/${ID}`);
  await press('switch', 'Save Diyaluma Falls');
  expect(
    await screen.findByRole('switch', { name: 'Save Diyaluma Falls', checked: true }),
  ).toBeOnTheScreen();
});

test('can be added to the trip once', async () => {
  await open(`/places/${ID}`);
  await press('button', 'Add to trip');
  expect(useTripDraft.getState().stops).toMatchObject([
    { name: 'Diyaluma Falls', placeId: ID, dwellMinutes: 180 },
  ]);
  await press('button', 'Open trip');
  expect(screen).toHavePathname('/trip');
});

test('a full trip says so', async () => {
  const stop = { name: 'x', position: { lat: 7, lng: 80 }, placeId: 'x' };
  for (let index = 0; index < MAX_STOPS; index += 1) useTripDraft.getState().addStop(stop);
  await open(`/places/${ID}`);
  expect(await screen.findByText(/which is the maximum/)).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Add to trip', disabled: true })).toBeOnTheScreen();
});

test('an unknown place explains itself and leads back', async () => {
  await open('/places/unknown');
  expect(await screen.findByText('Not found')).toBeOnTheScreen();
  await press('button', 'Back');
  expect(screen).toHavePathname('/');
});

describe('a place of the map provider', () => {
  test('opened by a link it is requested, and shown with the credits', async () => {
    const get = jest.spyOn(api, 'GET');
    await open('/places/found/mock-kandy');
    expect(await screen.findByRole('header', { name: 'Kandy' })).toBeOnTheScreen();
    expect(screen.getByRole('link', { name: 'Powered by Geoapify' })).toBeOnTheScreen();
    expect(screen.getByRole('link', { name: '© OpenStreetMap contributors' })).toBeOnTheScreen();
    expect(get).toHaveBeenCalledWith(
      '/v1/places/{provider_place_id}',
      expect.objectContaining({
        params: { path: { provider_place_id: 'mock-kandy' }, query: { language: 'en' } },
      }),
    );
  });

  test('opens directions with the position and not the place ID', async () => {
    const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue();
    await open('/places/found/mock-kandy');
    await press('button', 'Directions');
    const url = new URL(openURL.mock.calls[0]?.[0] ?? '');
    expect(url.searchParams.get('destination')).toBe('7.291,80.636');
    expect(url.href).not.toContain('mock-kandy');
  });

  test('is added once, with its name and position', async () => {
    await open('/places/found/mock-kandy');
    await press('button', 'Add to trip');
    expect(await screen.findByRole('button', { name: 'Open trip' })).toBeOnTheScreen();
    expect(useTripDraft.getState().stops).toMatchObject([
      { name: 'Kandy', placeId: null, position: { lat: 7.291, lng: 80.636 } },
    ]);
  });
});
