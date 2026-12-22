/**
 * @file explore.test.tsx
 * @description The Explore tab, choosing an area and adding a place to a trip.
 * @author ChamathDilshanC
 * @created 2026-12-21
 * @lastModified 2026-12-22
 * @module __tests__/explore
 */
import { act, screen, userEvent, waitFor } from '@testing-library/react-native';
import { onlineManager } from '@tanstack/react-query';
import * as Location from 'expo-location';
import { renderRouter } from 'expo-router/testing-library';
import { Linking } from 'react-native';

import { api, ApiError } from '@/lib/api';
import { readLastExplore, saveLastExplore } from '@/lib/offline';
import { useExploreSearch } from '@/stores/exploreSearch';
import { MAX_STOPS, useTripDraft } from '@/stores/tripDraft';
import { readDevice, resetDevice, signInToEmptyAccount, TEST_USER } from '@/testing';

const KANDY = { name: 'Kandy', position: { lat: 7.291, lng: 80.636 } };
const JAFFNA = { name: 'Jaffna', position: { lat: 9.661, lng: 80.025 } };

const open = (initialUrl = '/explore') => renderRouter('./app', { initialUrl });
const press = async (role: string, name: string | RegExp) =>
  userEvent.press(await screen.findByRole(role, { name }));
const card = (name: string) => screen.findByRole('button', { name: new RegExp(`^${name}, `) });
/** The names of the places from top to bottom. */
const names = () =>
  screen
    .getAllByRole('button', { name: /^Add .* to a trip$/ })
    .map((button) => String(button.props.accessibilityLabel).slice(4, -10));
const calls = (get: jest.SpyInstance, path: string) =>
  get.mock.calls.filter(([called]) => called === path).map(([, options]) => options);

function fakeCalls(path: string, answer: () => unknown) {
  for (const method of ['GET', 'POST'] as const) {
    const real = api[method] as (...all: unknown[]) => unknown;
    jest
      .spyOn(api, method)
      .mockImplementation(((called: string, ...rest: unknown[]) =>
        called === path ? answer() : real(called, ...rest)) as never);
  }
}
const respond = (data: unknown) =>
  Promise.resolve({ data, response: new Response(null, { status: 200 }) });

beforeEach(async () => {
  await resetDevice();
  await signInToEmptyAccount();
  useTripDraft.getState().clear();
  useExploreSearch.getState().reset();
  useExploreSearch.getState().change({ area: KANDY });
});
afterEach(async () => {
  jest.restoreAllMocks();
  await act(async () => onlineManager.setOnline(true));
  await resetDevice();
});

test('is the second tab', async () => {
  await open('/');
  const labels = screen.getAllByRole('tab').map((tab) => tab.props.accessibilityLabel);
  expect(labels.slice(0, 2)).toEqual(['Home', 'Explore']);
  await press('tab', 'Explore');
  expect(screen).toHavePathname('/explore');
});

test('lists our places first, then others by distance, with weather and credits', async () => {
  const post = jest.spyOn(api, 'POST');
  await open();
  expect(await card('Temple of the Tooth')).toBeOnTheScreen();
  expect(names()).toEqual([
    'Temple of the Tooth',
    'Hanthana Range',
    "Arthur's Seat",
    'National Museum',
    'Kandy Lake',
    'Bahirawakanda Viewpoint',
    'Udawattakele Forest',
    'Commonwealth War Cemetery',
    'Ceylon Tea Museum',
    'Royal Botanical Garden',
  ]);
  expect(
    await screen.findByRole('button', {
      name: /^Kandy Lake, Parks and nature, 770 m, \d+°, [A-Z]/,
    }),
  ).toBeOnTheScreen();
  expect(await screen.findByRole('button', { name: /^Kandy, -?\d+°/ })).toBeOnTheScreen();
  for (const credit of ['Powered by Geoapify', '© OpenStreetMap contributors', 'MET Norway']) {
    expect(screen.getByRole('link', { name: credit })).toBeOnTheScreen();
  }
  expect(screen.getByRole('header', { name: 'On Serisara' })).toBeOnTheScreen();
  expect(screen.getByRole('header', { name: 'More places' })).toBeOnTheScreen();
  // Ten places lie in four areas of the forecast.
  const [request, ...others] = calls(post, '/v1/weather/summaries');
  expect(others).toEqual([]);
  expect(request.body.points.length).toBeLessThan(5);
});

test('other orders keep our places in front', async () => {
  await open();
  await card('Kandy Lake');
  await press('tab', 'Best known');
  expect(names().slice(0, 3)).toEqual(['Temple of the Tooth', 'Hanthana Range', 'National Museum']);
  await press('tab', 'Hidden gems');
  expect(names().slice(0, 4)).toEqual([
    'Hanthana Range',
    'Temple of the Tooth',
    "Arthur's Seat",
    'Bahirawakanda Viewpoint',
  ]);
});

test('distance and kind are sent once after quick taps', async () => {
  const get = jest.spyOn(api, 'GET');
  await open();
  await card('Kandy Lake');
  await press('radio', '50 km');
  await press('radio', '25 km');
  await press('radio', 'Waterfall');
  expect(screen.getByRole('radio', { name: '25 km', checked: true })).toBeOnTheScreen();
  expect(await card('Huluganga Falls')).toBeOnTheScreen();
  expect(names()).toEqual(['Huluganga Falls']);
  expect(calls(get, '/v1/explore').map(({ params }) => params.query)).toEqual([
    { ...KANDY.position, radius_km: 10, category: undefined, language: 'en' },
    { ...KANDY.position, radius_km: 25, category: 'waterfall', language: 'en' },
  ]);
});

test('few results offer a larger distance and never search it by themselves', async () => {
  const get = jest.spyOn(api, 'GET');
  useExploreSearch.getState().change({ category: 'waterfall' });
  await open();
  expect(await screen.findByText('Nothing found here')).toBeOnTheScreen();
  expect(calls(get, '/v1/explore')).toHaveLength(1);
  await press('button', 'Search within 25 km');
  expect(await card('Huluganga Falls')).toBeOnTheScreen();
  await press('button', 'Search within 50 km');
  await waitFor(() => expect(calls(get, '/v1/explore')).toHaveLength(3));
  expect(screen.queryByRole('button', { name: /^Search within/ })).toBeNull();
});

test('shows twenty places, then more, with one request of weather for each', async () => {
  const places = Array.from({ length: 45 }, (_, index) => ({
    provider_place_id: `p${index}`,
    name: `Place ${index}`,
    category: 'nature',
    lat: 7 + index / 10,
    lng: 80.5,
    distance_m: index * 100,
    is_known: false,
  }));
  fakeCalls('/v1/explore', () => respond({ own_places: [], places, provider_status: 'ok' }));
  const post = jest.spyOn(api, 'POST');
  await open();
  await card('Place 0');
  await press('button', 'Show more');
  await waitFor(() => expect(calls(post, '/v1/weather/summaries')).toHaveLength(2));
  await press('button', 'Show more');
  await waitFor(() => expect(calls(post, '/v1/weather/summaries')).toHaveLength(3));
  expect(calls(post, '/v1/weather/summaries').map(({ body }) => body.points.length)).toEqual([
    20, 20, 5,
  ]);
  expect(screen.queryByRole('button', { name: 'Show more' })).toBeNull();
});

test('guests see our places and an invitation', async () => {
  await resetDevice();
  await open();
  await card('Temple of the Tooth');
  expect(names()).toEqual(['Temple of the Tooth', 'Hanthana Range']);
  expect(screen.queryByRole('link', { name: 'Powered by Geoapify' })).toBeNull();
  await press('button', /^See more places/);
  expect(screen).toHavePathname('/sign-in');
});

test.each([
  ['limit_reached', /^Today's limit/, false],
  ['unavailable', 'More places are not available right now.', true],
])('%s keeps our places and says why others are missing', async (status, text, canRetry) => {
  const answer = jest.fn(() => respond({ own_places: [], places: [], provider_status: status }));
  fakeCalls('/v1/explore', answer);
  await open();
  expect(await screen.findByText(text)).toBeOnTheScreen();
  expect(screen.queryByRole('button', { name: 'Try again' }) !== null).toBe(canRetry);
  if (!canRetry) return;
  await press('button', 'Try again');
  await waitFor(() => expect(answer).toHaveBeenCalledTimes(2));
});

test('a refused request explains itself', async () => {
  const error = new ApiError({
    type: 'rate_limited',
    status: 429,
    detail: 'Slow down.',
    retryAfterS: 30,
  });
  fakeCalls('/v1/explore', () => Promise.reject(error));
  await open();
  expect(await screen.findByText('Too many requests')).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: /^Try again in/ })).toBeOnTheScreen();
});

test('without weather the places are still there', async () => {
  const error = new ApiError({ type: 'weather_unavailable', status: 503, detail: 'None.' });
  fakeCalls('/v1/weather/summaries', () => Promise.reject(error));
  await open();
  expect(
    await screen.findByRole('button', { name: 'Kandy Lake, Parks and nature, 770 m' }),
  ).toBeOnTheScreen();
});

test('places open their own screens without another request', async () => {
  const get = jest.spyOn(api, 'GET');
  await open();
  await userEvent.press(await card('Kandy Lake'));
  expect(screen).toHavePathname('/places/found/mock-kandy-lake');
  expect(screen.getByRole('header', { name: 'Kandy Lake' })).toBeOnTheScreen();
  expect(calls(get, '/v1/places/{provider_place_id}')).toEqual([]);
  await press('button', 'Back');
  await userEvent.press(await card('Hanthana Range'));
  expect(screen).toHavePathname('/places/00000000-0000-4000-8000-000000000012');
});

test('the area opens in Google Maps by its position only', async () => {
  const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue();
  await open();
  await card('Kandy Lake');
  await press('button', 'Open this area in Google Maps');
  const url = String(openURL.mock.calls[0]?.[0]);
  expect(url).toContain('map_action=map');
  expect(url).toContain('center=7.291%2C80.636');
  expect(url).not.toContain('Kandy');
});

describe('the area', () => {
  test('without one it asks, and a town can be chosen', async () => {
    const get = jest.spyOn(api, 'GET');
    useExploreSearch.getState().reset();
    await open();
    expect(await screen.findByText('Where do you want to explore?')).toBeOnTheScreen();
    expect(calls(get, '/v1/explore')).toEqual([]);
    await press('button', 'Choose a town or place');
    await userEvent.type(await screen.findByLabelText('Town or place'), 'ella');
    await press('button', 'Ella, Uva Province');
    expect(screen).toHavePathname('/explore');
    expect(await card("Little Adam's Peak")).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Area: Ella. Change it' })).toBeOnTheScreen();
  });

  test('one of our places can be the area', async () => {
    await open('/area');
    await userEvent.type(await screen.findByLabelText('Town or place'), 'galle');
    await press('button', 'Galle Fort, Galle');
    expect(screen).toHavePathname('/explore');
    expect(useExploreSearch.getState().area).toEqual({
      name: 'Galle Fort',
      position: { lat: 6.027, lng: 80.217 },
    });
  });

  test('a name that nobody knows says so', async () => {
    await open('/area');
    await userEvent.type(await screen.findByLabelText('Town or place'), 'xyzxyz');
    expect(await screen.findByText(/Check the spelling/)).toBeOnTheScreen();
  });

  test('the position of the user is the area after a tap', async () => {
    const granted = { granted: true, canAskAgain: true } as Location.LocationPermissionResponse;
    const coords = { latitude: 6.8731, longitude: 81.0489 };
    jest.mocked(Location.requestForegroundPermissionsAsync).mockImplementation(async () => {
      jest.mocked(Location.getForegroundPermissionsAsync).mockResolvedValue(granted);
      jest
        .mocked(Location.getLastKnownPositionAsync)
        .mockResolvedValue({ coords } as Location.LocationObject);
      return granted;
    });
    await open();
    await press('button', 'Area: Kandy. Change it');
    await press('button', 'My location');
    expect(screen).toHavePathname('/explore');
    expect(await card("Little Adam's Peak")).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Area: My location. Change it' })).toBeOnTheScreen();
    jest
      .mocked(Location.getForegroundPermissionsAsync)
      .mockResolvedValue({ ...granted, granted: false });
    jest.mocked(Location.getLastKnownPositionAsync).mockResolvedValue(null);
  });
});

describe('without a connection', () => {
  const goOffline = () => act(async () => onlineManager.setOnline(false));

  test('the last answer stays with its weather, and there is no other search', async () => {
    await open();
    await screen.findByRole('button', { name: /^Kandy Lake, .*°/ });
    await waitFor(async () => expect((await readLastExplore(TEST_USER))?.weather).not.toBeNull());
    await goOffline();
    expect(await screen.findByText(/^No connection. Saved at \d\d:\d\d$/)).toBeOnTheScreen();
    expect(screen.getByText('Kandy · 10 km')).toBeOnTheScreen();
    expect(await screen.findByRole('button', { name: /^Kandy Lake, .*°/ })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: /^Kandy, -?\d+°/ })).toBeOnTheScreen();
    expect(screen.queryByRole('radio')).toBeNull();
    expect(screen.queryByRole('button', { name: /^Area:/ })).toBeNull();
  });

  test('an old answer has its date and no weather', async () => {
    await open();
    await card('Kandy Lake');
    await waitFor(async () => expect((await readLastExplore(TEST_USER))?.weather).not.toBeNull());
    const last = await readLastExplore(TEST_USER);
    await goOffline();
    if (!last) throw new Error('Nothing is stored.');
    await screen.findByText(/Saved at/);
    await act(async () => onlineManager.setOnline(true));
    await saveLastExplore(TEST_USER, { ...last, savedAt: Date.parse('2026-01-05T04:00:00Z') });
    await goOffline();
    expect(await screen.findByText('No connection. Saved at 2026-01-05 09:30')).toBeOnTheScreen();
    expect(
      screen.getByRole('button', { name: 'Kandy Lake, Parks and nature, 770 m' }),
    ).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: /^Weather/ })).toBeNull();
  });

  test('with nothing stored it says so', async () => {
    useExploreSearch.getState().reset();
    await open();
    await goOffline();
    expect(await screen.findByText(/There are none yet/)).toBeOnTheScreen();
  });

  test('signing out removes the answer', async () => {
    await open();
    await card('Kandy Lake');
    await waitFor(async () => expect(await readDevice()).toContain('Kandy Lake'));
    await press('tab', 'Profile');
    await press('button', 'Sign out');
    await waitFor(async () => expect(await readDevice()).not.toContain('Kandy Lake'));
    expect(useExploreSearch.getState().area).toBeNull();
  });
});

describe('adding to a trip', () => {
  const add = async (name: string) => press('button', `Add ${name} to a trip`);
  const stops = () => useTripDraft.getState().stops.map(({ name }) => name);

  test('a new trip', async () => {
    await open();
    await add('Kandy Lake');
    await press('button', 'New trip');
    expect(await screen.findByText('Kandy Lake is in your trip.')).toBeOnTheScreen();
    expect(useTripDraft.getState().stops).toMatchObject([
      { name: 'Kandy Lake', placeId: null, position: { lat: 7.291, lng: 80.643 } },
    ]);
    await press('button', 'Keep exploring');
    await add('Hanthana Range');
    await press('button', 'The trip you are planning');
    expect(stops()).toEqual(['Kandy Lake', 'Hanthana Range']);
    await press('button', 'Open trip');
    expect(screen).toHavePathname('/trip');
  });

  test('the planned trip is only replaced after a question', async () => {
    useTripDraft.getState().addStop({ ...JAFFNA, placeId: null });
    await open();
    await add('Kandy Lake');
    await press('button', 'New trip');
    expect(screen.getByRole('header', { name: /^Replace the trip/ })).toBeOnTheScreen();
    await press('button', 'Cancel');
    expect(stops()).toEqual(['Jaffna']);
    await press('button', 'New trip');
    await press('button', 'Replace');
    expect(stops()).toEqual(['Kandy Lake']);
  });

  test('a saved trip is opened with the place at its end', async () => {
    const draft = useTripDraft.getState();
    draft.addStop({ ...JAFFNA, placeId: null });
    draft.addStop({ ...KANDY, placeId: null });
    await open('/trip');
    await press('button', 'Save trip');
    await userEvent.type(await screen.findByLabelText('Name of the trip'), 'North');
    await press('button', 'Save');
    await waitFor(() => expect(stops()).toEqual([]));
    await press('tab', 'Explore');
    await add('Kandy Lake');
    await press('button', /^North, 2 stops/);
    expect(stops()).toEqual(['Jaffna', 'Kandy', 'Kandy Lake']);
    expect(useTripDraft.getState().tripId).not.toBeNull();
    expect(screen.getByText(/save it to keep/)).toBeOnTheScreen();
  });

  test('a place is not added twice, nor to a full trip', async () => {
    const { addStop } = useTripDraft.getState();
    addStop({ name: 'Kandy Lake', position: { lat: 7.291, lng: 80.643 }, placeId: null });
    await open();
    await add('Kandy Lake');
    expect(screen.getByText(/Already in this trip/)).toBeOnTheScreen();
    await press('button', 'Close');
    await act(async () => {
      for (let count = 1; count < MAX_STOPS; count += 1) addStop({ ...JAFFNA, placeId: null });
    });
    await add('Hanthana Range');
    expect(screen.getByText(/which is the maximum/)).toBeOnTheScreen();
    expect(stops()).toHaveLength(MAX_STOPS);
  });
});
