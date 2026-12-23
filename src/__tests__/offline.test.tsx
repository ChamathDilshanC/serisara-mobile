/**
 * @file offline.test.tsx
 * @description Saving and the time without a connection, through the screens.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module __tests__/offline
 */
import { act, screen, userEvent, waitFor } from '@testing-library/react-native';
import { onlineManager } from '@tanstack/react-query';
import { renderRouter } from 'expo-router/testing-library';

import { api, ApiError } from '@/lib/api';
import { useTripDraft } from '@/stores/tripDraft';
import { resetDevice, signInToEmptyAccount } from '@/testing';

const open = (initialUrl: string) => renderRouter('./app', { initialUrl });
const press = async (name: string | RegExp) =>
  userEvent.press(await screen.findByRole('button', { name }));
const tab = (name: string) => userEvent.press(screen.getByRole('tab', { name }));

const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] as const;
/** Cuts the connection: every call fails, and the device knows it. */
async function goOffline() {
  const error = new ApiError({ type: 'network', status: 0, detail: 'offline' });
  for (const method of METHODS) jest.spyOn(api, method).mockRejectedValue(error);
  await act(async () => onlineManager.setOnline(false));
}
async function goOnline() {
  jest.restoreAllMocks();
  await act(async () => onlineManager.setOnline(true));
}

const ELLA_ROCK = {
  name: 'Ella Rock',
  position: { lat: 6.857, lng: 81.047 },
  placeId: '00000000-0000-4000-8000-000000000002',
};
const KANDY = {
  name: 'Kandy',
  position: { lat: 7.2906, lng: 80.6337 },
  placeId: null,
};
const plan = () => {
  const { addStop } = useTripDraft.getState();
  [ELLA_ROCK, KANDY].forEach((stop) => addStop(stop));
};

beforeEach(async () => {
  useTripDraft.getState().clear();
  await resetDevice();
  await signInToEmptyAccount();
});
afterEach(async () => {
  await goOnline();
  await resetDevice();
});

async function saveTrip(title: string) {
  await press('Save trip');
  await userEvent.type(await screen.findByLabelText('Name of the trip'), title);
  await press('Save');
}

test('a trip is saved, opened, changed and deleted', async () => {
  plan();
  await open('/trip');
  await saveTrip('Hills');
  expect(await screen.findByRole('button', { name: /^Hills, 2 stops · Car$/ })).toBeOnTheScreen();
  expect(screen).toHavePathname('/trips');
  expect(useTripDraft.getState().stops).toEqual([]);

  await press(/^Hills/);
  expect(await screen.findByText('Kandy')).toBeOnTheScreen();
  expect(screen.getByRole('link', { name: '© OpenStreetMap contributors' })).toBeOnTheScreen();
  expect(screen.getByText(/Saved in your account/)).toBeOnTheScreen();

  await press('Change trip');
  expect(await screen.findByRole('button', { name: 'Save changes' })).toBeOnTheScreen();
  await press('Save changes');
  await userEvent.type(await screen.findByLabelText('Name of the trip'), ' in May');
  await press('Save');
  await press(/^Hills in May/);
  await press('Delete trip');
  await userEvent.press(screen.getAllByRole('button', { name: 'Delete trip' }).at(-1) as never);
  expect(await screen.findByText('No trips yet')).toBeOnTheScreen();
}, 60_000);

test('a route of a saved trip is calculated again', async () => {
  plan();
  await open('/trip');
  await saveTrip('Hills');
  await press(/^Hills/);
  await waitFor(() => expect(screen.getByRole('button', { name: 'Show route' })).toBeEnabled());
  await press('Show route');
  expect(await screen.findByText('Arrival times')).toBeOnTheScreen();
});

test('opening a saved trip asks before it replaces another plan', async () => {
  plan();
  await open('/trip');
  await saveTrip('Hills');
  await act(async () => plan());
  await press(/^Hills/);
  await waitFor(() => expect(screen.getByRole('button', { name: 'Change trip' })).toBeEnabled());
  await press('Change trip');
  expect(await screen.findByText('Replace the trip you are planning?')).toBeOnTheScreen();
  await press('Replace');
  expect(screen).toHavePathname('/trip');
  expect(useTripDraft.getState().title).toBe('Hills');
});

test('a trip made without a connection waits and is uploaded later', async () => {
  plan();
  await open('/trip');
  await goOffline();
  expect(await screen.findByText(/^No connection\. Saved trips/)).toBeOnTheScreen();
  await saveTrip('Offline');
  await press(/^Offline, .*Waiting to be uploaded$/);
  // Everything about the stops is on the device.
  expect(await screen.findByText('Kandy')).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Change trip' })).toBeEnabled();

  await goOnline();
  expect(await screen.findByText(/Saved in your account/)).toBeOnTheScreen();
  expect(screen.queryByText(/^No connection\./)).toBeNull();
});

test('signing out with waiting changes asks first', async () => {
  plan();
  await open('/trip');
  await goOffline();
  await saveTrip('Offline');
  await screen.findByRole('button', { name: /^Offline/ });
  await tab('Profile');
  await press('Sign out');
  expect(await screen.findByText(/not uploaded yet: 1/)).toBeOnTheScreen();
  await press('Sign out anyway');
  expect(await screen.findByText('You are not signed in')).toBeOnTheScreen();
});

test('a saved place is listed and opens without a connection', async () => {
  await open('/');
  await userEvent.press(
    await screen.findByRole('button', { name: /^Temple of the Tooth/, expanded: false }),
  );
  await userEvent.press(await screen.findByRole('switch', { name: 'Save Temple of the Tooth' }));
  await tab('Saved');
  expect(await screen.findByRole('button', { name: /^Temple of the Tooth, Kandy/ })).toBeVisible();
  await goOffline();
  await press(/^Temple of the Tooth/);
  expect(await screen.findByRole('header', { name: 'Temple of the Tooth' })).toBeOnTheScreen();
});

test('a guide is downloaded, used without a connection and deleted', async () => {
  await open('/offline');
  await press('Download Ella and surroundings');
  expect(await screen.findByText(/On this device/)).toBeOnTheScreen();
  await goOffline();
  await press('Back');
  // Kandy is further away than 50 km, but the guide is all there is.
  expect(await screen.findByRole('button', { name: /^Ella Rock/ })).toBeOnTheScreen();
  await tab('Saved');
  await press(/^Offline guides/);
  await press('Delete Ella and surroundings from this device');
  await press('Delete guide');
  await waitFor(() => expect(screen.queryByText(/On this device/)).toBeNull());
}, 60_000);

test('a failed download can be repeated', async () => {
  await open('/offline');
  const name = await screen.findByRole('button', { name: /^Download Ella/ });
  jest
    .spyOn(api, 'GET')
    .mockRejectedValueOnce(new ApiError({ type: 'network', status: 0, detail: 'off' }));
  await userEvent.press(name);
  expect(await screen.findByText(/Download failed/)).toBeOnTheScreen();
  await press(/^Download Ella/);
  expect(await screen.findByText(/On this device/)).toBeOnTheScreen();
});

describe('guests', () => {
  beforeEach(resetDevice);

  test('are asked to sign in when they save a place or a trip', async () => {
    await open('/');
    await userEvent.press(
      await screen.findByRole('button', { name: /^Temple of the Tooth/, expanded: false }),
    );
    await userEvent.press(await screen.findByRole('switch', { name: 'Save Temple of the Tooth' }));
    expect(screen).toHavePathname('/sign-in');
  });

  test('can plan, sign in for the route, and then see it', async () => {
    plan();
    await open('/trip');
    await press('Show route');
    expect(await screen.findByText('Please sign in')).toBeOnTheScreen();
    await press('Sign in');
    await press('Continue with Google');
    expect(await screen.findByText('Arrival times')).toBeOnTheScreen();
    expect(screen).toHavePathname('/route');
  });

  test('find our places and an invitation instead of other suggestions', async () => {
    const get = jest.spyOn(api, 'GET');
    await open('/search');
    await userEvent.type(await screen.findByLabelText('Search places'), 'kan');
    await press(/^Search all of Sri Lanka/);
    expect(screen).toHavePathname('/sign-in');
    expect(get.mock.calls.map((call: unknown[]) => call[0])).not.toContain(
      '/v1/places/autocomplete',
    );
  });

  test('are invited to sign in for guides', async () => {
    await open('/offline');
    expect(await screen.findByText('Take guides with you')).toBeOnTheScreen();
  });
});
