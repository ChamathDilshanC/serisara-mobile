/**
 * @file trip.test.tsx
 * @description Planning a trip and looking at its route inside the real app, in mock mode.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module __tests__/trip
 */
import { fireEvent, screen, userEvent, within } from '@testing-library/react-native';
import * as Location from 'expo-location';
import { renderRouter } from 'expo-router/testing-library';
import { Linking } from 'react-native';

import { api, ApiError } from '@/lib/api';
import { PLACES, TOWNS } from '@/lib/api/mock/places';
import * as maps from '@/lib/maps';
import { storage } from '@/lib/storage';
import { useRouteRequest } from '@/stores/routeRequest';
import { useTripDraft } from '@/stores/tripDraft';
import { signInForTest } from '@/testing';

const open = (initialUrl: string) => renderRouter('./app', { initialUrl });
const press = async (role: string, name: string | RegExp) =>
  userEvent.press(await screen.findByRole(role, { name }));
const names = () => useTripDraft.getState().stops.map(({ name }) => name);

function addTown(name: string, dwellMinutes = 0) {
  const town = TOWNS.find((candidate) => candidate.name === name);
  if (!town) throw new Error(name);
  useTripDraft.getState().addStop({
    name,
    position: { lat: town.lat, lng: town.lng },
    placeId: null,
    googlePlaceId: town.google_place_id,
    dwellMinutes,
  });
}

/** Grants the location and puts the user into Colombo. */
function locateUser() {
  jest
    .mocked(Location.getForegroundPermissionsAsync)
    .mockResolvedValue({ granted: true } as Location.LocationPermissionResponse);
  jest
    .mocked(Location.getLastKnownPositionAsync)
    .mockResolvedValue({ coords: { latitude: 6.934, longitude: 79.85 } } as never);
}

/** The touch data React Native hands to a pan responder, after a vertical move. */
function touchAt(y: number, time: number) {
  const touch = {
    touchActive: true,
    startPageX: 0,
    startPageY: 0,
    startTimeStamp: 0,
    currentPageX: 0,
    currentPageY: y,
    currentTimeStamp: time,
    previousPageX: 0,
    previousPageY: 0,
    previousTimeStamp: 0,
  };
  return {
    nativeEvent: { touches: [] },
    touchHistory: {
      touchBank: [touch],
      numberActiveTouches: 1,
      indexOfSingleActiveTouch: 0,
      mostRecentTimeStamp: time,
    },
  };
}

const unlocated = jest.mocked(Location.getForegroundPermissionsAsync).getMockImplementation();

beforeEach(async () => {
  await signInForTest();
  useTripDraft.getState().clear();
  useRouteRequest.setState({ request: null });
  jest.mocked(Location.getForegroundPermissionsAsync).mockImplementation(unlocated);
});
afterEach(() => jest.restoreAllMocks());

describe('planner', () => {
  test('starts empty and needs two stops', async () => {
    await open('/trip');
    expect(await screen.findByText(/at least two stops/)).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Show route', disabled: true })).toBeOnTheScreen();
    await press('button', 'Add a stop');
    expect(screen).toHavePathname('/search');
  });

  test('a place found by search ends up in the open planner', async () => {
    addTown('Colombo Fort');
    await open('/trip');
    await press('button', 'Add a stop');
    await press('button', /^Temple of the Tooth/);
    await press('button', 'Add to trip');
    await press('button', 'Open trip');
    expect(screen).toHavePathname('/trip');
    expect(
      await screen.findByRole('button', { name: '2. Temple of the Tooth, Destination' }),
    ).toBeOnTheScreen();
  });

  test('can start from the user', async () => {
    locateUser();
    addTown('Kandy');
    await open('/trip');
    await press('button', 'Start from my location');
    expect(await screen.findByRole('button', { name: '1. My location, Start' })).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Start from my location' })).toBeNull();
  });

  test('stops can be sorted with a screen reader', async () => {
    for (const town of ['Colombo Fort', 'Kandy', 'Ella']) addTown(town);
    await open('/trip');
    const handle = await screen.findByLabelText('Move Ella');
    await fireEvent(handle, 'accessibilityAction', { nativeEvent: { actionName: 'decrement' } });
    expect(names()).toEqual(['Colombo Fort', 'Ella', 'Kandy']);
  });

  test.each([
    [160, ['Kandy', 'Ella', 'Colombo Fort']],
    [80, ['Kandy', 'Colombo Fort', 'Ella']],
    [20, ['Colombo Fort', 'Kandy', 'Ella']],
    [-300, ['Colombo Fort', 'Kandy', 'Ella']],
  ])('dragging the first stop by %s points', async (distance, expected) => {
    for (const town of ['Colombo Fort', 'Kandy', 'Ella']) addTown(town);
    await open('/trip');
    const handle = await screen.findByLabelText('Move Colombo Fort');
    await fireEvent(handle, 'responderGrant', touchAt(0, 0));
    await fireEvent(handle, 'responderMove', touchAt(distance, 10));
    await fireEvent(handle, 'responderRelease', touchAt(distance, 20));
    expect(names()).toEqual(expected);
  });

  test('a stop can be renamed, given a stay, moved and removed', async () => {
    for (const town of ['Colombo Fort', 'Kandy', 'Ella']) addTown(town);
    await open('/trip');
    await press('button', /^2\. Kandy/);
    // The name from Google is not offered as the user's own.
    const field = screen.getByLabelText('Your own name for this stop');
    expect(field).toHaveDisplayValue('');
    await fireEvent.changeText(field, 'Lunch');
    await press('radio', '1 h');
    expect(
      screen.getByRole('button', { name: '2. Lunch, Stay 1 h', includeHiddenElements: true }),
    ).toBeOnTheScreen();
    await press('button', 'Move down');
    expect(names()).toEqual(['Colombo Fort', 'Ella', 'Kandy']);
    await press('button', 'Remove stop');
    expect(names()).toEqual(['Colombo Fort', 'Ella']);
  });

  test('the trips tab leads back to the draft', async () => {
    addTown('Kandy');
    await open('/trips');
    await press('button', 'Continue planning (1)');
    await press('button', 'Clear trip');
    expect(names()).toEqual([]);
  });
});

describe('route', () => {
  test('a direct route offers alternatives with time, distance and delay', async () => {
    addTown('Colombo Fort');
    addTown('Ella');
    const write = jest.spyOn(storage, 'setItem');
    await open('/trip');
    await press('button', 'Show route');
    const fastest = await screen.findByRole('radio', { name: /^Fastest, .* in traffic$/ });
    expect(fastest).toBeChecked();
    await press('radio', /^Less traffic/);
    expect(screen.getByRole('radio', { name: /^Less traffic/ })).toBeChecked();
    expect(screen.getByText('Google Maps')).toBeOnTheScreen();
    expect(screen.getByText(/^Arrive \d\d:\d\d$/)).toBeOnTheScreen();
    expect(write).not.toHaveBeenCalled();
  });

  test('best order sorts the stops and can be kept', async () => {
    for (const town of ['Colombo Fort', 'Ella', 'Kandy', 'Trincomalee']) addTown(town, 30);
    await open('/trip');
    await press('switch', 'Best order');
    await press('button', 'Show route');
    await press('button', 'Use this order for my trip');
    expect(names()).toEqual(['Colombo Fort', 'Kandy', 'Ella', 'Trincomalee']);
    expect(await screen.findByRole('button', { name: 'Your trip has this order' })).toBeDisabled();
    expect(screen.getAllByText(/Stay 30 min/)).toHaveLength(2);
  });

  test('walking has no live traffic and no Waze', async () => {
    addTown('Kandy');
    addTown('Ella');
    await open('/trip');
    await press('radio', 'Walk');
    await press('button', 'Show route');
    expect(
      await screen.findByRole('radio', { name: /Without live traffic$/, checked: true }),
    ).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: /Waze/ })).toBeNull();
  });

  test('hands the stops over to Google Maps and the destination to Waze', async () => {
    const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue();
    for (const town of ['Colombo Fort', 'Kandy', 'Ella']) addTown(town);
    await open('/trip');
    await press('button', 'Show route');
    await press('button', 'Open in Google Maps');
    await press('button', 'Open destination in Waze');
    const [google, waze] = openURL.mock.calls.map(([url]) => new URL(url).searchParams);
    expect(google?.get('waypoints')).toBe('7.291,80.636');
    expect(waze?.get('ll')).toBe('6.873,81.049');
  });

  test('a refresh asks again, and nothing else does', async () => {
    const post = jest.spyOn(api, 'POST');
    addTown('Kandy');
    addTown('Ella');
    await open('/trip');
    await press('button', 'Show route');
    await press('button', 'Refresh');
    expect(post).toHaveBeenCalledTimes(2);
  });

  test('explains that no road connects the stops', async () => {
    jest
      .spyOn(api, 'POST')
      .mockRejectedValue(new ApiError({ type: 'route_not_found', status: 404, detail: '' }));
    addTown('Kandy');
    addTown('Ella');
    await open('/trip');
    await press('button', 'Show route');
    expect(await screen.findByText('No route found')).toBeOnTheScreen();
  });

  test('opened without stops it leads to the planner', async () => {
    await open('/route');
    expect(await screen.findByText(/at least two stops/)).toBeOnTheScreen();
    expect(screen).toHavePathname('/trip');
  });

  test('the map shows the route in traffic colours and the others in grey', async () => {
    jest.spyOn(maps, 'hasGoogleMap').mockReturnValue(true);
    addTown('Colombo Fort');
    addTown('Ella');
    await open('/trip');
    await press('button', 'Show route');
    const map = within(await screen.findByLabelText('Map of the route'));
    const colors = map.getAllByTestId('polyline').map((line) => line.props.strokeColor);
    expect(colors.filter((color) => color === '#6B6B6B')).toHaveLength(2);
    expect(colors).toEqual(expect.arrayContaining(['#1E8E5A', '#B86E00', '#C62828']));
    expect(map.getAllByTestId('marker')).toHaveLength(2);
    expect(screen.getByText('Jam')).toBeOnTheScreen();
  });
});

describe('directions to a place', () => {
  const url = `/places/${PLACES[3]?.id}`;

  test('start where the user is', async () => {
    locateUser();
    await open(url);
    await press('button', 'Directions');
    expect(await screen.findByRole('radio', { name: /^Fastest/ })).toBeOnTheScreen();
    expect(screen.getByText('My location')).toBeOnTheScreen();
    // The trip that is being planned is not touched.
    expect(names()).toEqual([]);
  });

  test('open Google Maps if the position stays unknown', async () => {
    const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue();
    await open(url);
    await press('button', 'Directions');
    expect(new URL(openURL.mock.calls[0]?.[0] ?? '').searchParams.get('destination')).toBe(
      '7.294,80.641',
    );
  });
});
