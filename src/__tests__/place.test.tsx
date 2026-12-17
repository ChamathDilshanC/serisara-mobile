/**
 * @file place.test.tsx
 * @description The details screens inside the real app, in mock mode.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module __tests__/place
 */
import { screen, userEvent, waitFor } from '@testing-library/react-native';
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

test('shows the distance from the user', async () => {
  jest
    .mocked(Location.getForegroundPermissionsAsync)
    .mockResolvedValueOnce({ granted: true } as Location.LocationPermissionResponse);
  jest
    .mocked(Location.getLastKnownPositionAsync)
    .mockResolvedValueOnce({ coords: { latitude: 6.857, longitude: 81.047 } } as never);
  await open(`/places/${ID}`);
  expect(await screen.findByLabelText('14 km from you')).toBeOnTheScreen();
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
    { name: 'Diyaluma Falls', placeId: ID, googlePlaceId: null, dwellMinutes: 180 },
  ]);
  await press('button', 'Open trip');
  expect(screen).toHavePathname('/trip');
});

test('a full trip says so', async () => {
  const stop = { name: 'x', position: { lat: 7, lng: 80 }, placeId: 'x', googlePlaceId: null };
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

describe('a place from Google', () => {
  test('is credited, and carries the session of the search', async () => {
    const get = jest.spyOn(api, 'GET');
    await open('/places/google/mock-kandy?session=s1');
    expect(await screen.findByRole('header', { name: 'Kandy' })).toBeOnTheScreen();
    expect(screen.getByText('Google Maps')).toBeOnTheScreen();
    expect(get).toHaveBeenCalledWith(
      '/v1/places/{google_place_id}',
      expect.objectContaining({
        params: {
          path: { google_place_id: 'mock-kandy' },
          query: { language: 'en', session_token: 's1' },
        },
      }),
    );
  });

  test('opens directions with the place ID', async () => {
    const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue();
    await open('/places/google/mock-kandy');
    await press('button', 'Directions');
    const url = new URL(openURL.mock.calls[0]?.[0] ?? '');
    expect(url.searchParams.get('destination')).toBe('7.291,80.636');
    expect(url.searchParams.get('destination_place_id')).toBe('mock-kandy');
  });

  test('is added with its ID', async () => {
    await open('/places/google/mock-kandy');
    await press('button', 'Add to trip');
    await waitFor(() =>
      expect(useTripDraft.getState().stops).toMatchObject([
        { placeId: null, googlePlaceId: 'mock-kandy' },
      ]),
    );
  });
});
