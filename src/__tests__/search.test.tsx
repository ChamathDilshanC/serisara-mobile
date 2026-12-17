/**
 * @file search.test.tsx
 * @description The search screen inside the real app, in mock mode.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module __tests__/search
 */
import { act, fireEvent, screen, userEvent, waitFor } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';

import { api, ApiError } from '@/lib/api';
import { storage } from '@/lib/storage';
import { useRecents } from '@/features/search';
import { useFilters } from '@/stores/filters';
import { signInForTest } from '@/testing';

const open = (initialUrl = '/search') => renderRouter('./app', { initialUrl });
const press = async (role: string, name: string | RegExp) =>
  userEvent.press(await screen.findByRole(role, { name }));
const type = async (text: string) =>
  fireEvent.changeText(await screen.findByLabelText('Search places'), text);

/** The query of every call to the suggestions. */
function suggestionCalls(get: jest.SpyInstance) {
  return get.mock.calls
    .filter(([path]) => path === '/v1/places/autocomplete')
    .map(([, options]) => options.params.query);
}

beforeEach(async () => {
  await signInForTest();
  useRecents.getState().clear();
  useFilters.getState().reset();
});
afterEach(() => jest.restoreAllMocks());

test('an empty search lists our places', async () => {
  await open();
  expect(await screen.findByRole('header', { name: 'Places to explore' })).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: /^Temple of the Tooth, Kandy/ })).toBeOnTheScreen();
  // The user's position is unknown, so no distance is shown.
  expect(screen.queryByText(/km/)).toBeNull();
});

test('typing finds our places and places from Google, with the credit', async () => {
  await open();
  await type('kan');
  expect(await screen.findByRole('button', { name: 'Kandy, Central Province' })).toBeOnTheScreen();
  expect(screen.getByText('Google Maps')).toBeOnTheScreen();
  await type('hant');
  expect(await screen.findByRole('button', { name: /^Hanthana Range/ })).toBeOnTheScreen();
  expect(screen.queryByRole('button', { name: /^Temple/ })).toBeNull();
});

test('waits for a pause in typing and uses one session until a place is chosen', async () => {
  const get = jest.spyOn(api, 'GET');
  await open();
  for (const text of ['k', 'ka', 'kan']) await type(text);
  await press('button', 'Kandy, Central Province');
  expect(suggestionCalls(get)).toHaveLength(1);
  const [first] = suggestionCalls(get);
  expect(first).toMatchObject({ q: 'kan', language: 'en', lat: 7.291, lng: 80.636 });
  expect(screen).toHavePathname('/places/google/mock-kandy');
  expect(screen).toHaveSearchParams({ id: 'mock-kandy', session: first.session_token });

  await press('button', 'Back');
  await type('gal');
  await screen.findByRole('button', { name: 'Galle, Southern Province' });
  expect(suggestionCalls(get).at(-1).session_token).not.toBe(first.session_token);
});

test('remembers our places and the typed words, but nothing from Google', async () => {
  const write = jest.spyOn(storage, 'setItem');
  await open();
  await type('kan');
  await press('button', 'Kandy, Central Province');
  await press('button', 'Back');
  await type('');
  await press('button', /^Hanthana Range/);
  await press('button', 'Back');

  expect(await screen.findByRole('header', { name: 'Recent searches' })).toBeOnTheScreen();
  expect(useRecents.getState().items).toEqual([
    { type: 'place', id: expect.any(String), name: 'Hanthana Range' },
    { type: 'query', text: 'kan' },
  ]);
  const written = JSON.stringify(write.mock.calls);
  expect(written).toContain('Hanthana Range');
  expect(written).not.toMatch(/mock-kandy|Central Province|"Kandy"/);

  await press('button', 'kan');
  expect(screen.getByDisplayValue('kan')).toBeOnTheScreen();
});

test('recent searches can be cleared', async () => {
  useRecents.getState().add({ type: 'query', text: 'beach' });
  await open();
  await press('button', 'Clear');
  expect(screen.queryByText('Recent searches')).toBeNull();
});

test('keeps at most eight recent searches, each once', () => {
  const { add } = useRecents.getState();
  for (let index = 0; index < 10; index += 1) add({ type: 'query', text: `q${index}` });
  add({ type: 'query', text: 'Q9' });
  const { items } = useRecents.getState();
  expect(items).toHaveLength(8);
  expect(items[0]).toEqual({ type: 'query', text: 'Q9' });
});

test('filters narrow the list and can be reset', async () => {
  await open('/search?filters=open');
  await press('radio', 'Hike');
  await press('radio', 'Up to 10 km');
  await press('button', 'Show places');
  await waitFor(() => expect(screen.queryByRole('button', { name: /^Temple/ })).toBeNull());
  expect(await screen.findByRole('button', { name: /^Hanthana Range/ })).toBeOnTheScreen();

  await press('button', 'Filters, in use');
  await press('radio', 'Food');
  await press('button', 'Close');
  expect(await screen.findByText('Nothing found')).toBeOnTheScreen();

  await press('button', 'Filters, in use');
  await press('button', 'Reset');
  await press('button', 'Show places');
  expect(await screen.findByRole('button', { name: /^Temple of the Tooth/ })).toBeOnTheScreen();
});

test('our places stay usable when suggestions fail', async () => {
  const real = api.GET;
  jest
    .spyOn(api, 'GET')
    .mockImplementation(((path: string, ...rest: unknown[]) =>
      path === '/v1/places/autocomplete'
        ? Promise.reject(new ApiError({ type: 'quota_exhausted', status: 503, detail: '' }))
        : (real as (...all: unknown[]) => unknown)(path, ...rest)) as typeof api.GET);
  await open();
  await type('hant');
  expect(await screen.findByText("Today's limit is reached")).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: /^Hanthana Range/ })).toBeOnTheScreen();
});

test('the home screen leads to the search and its filters', async () => {
  await open('/');
  await press('search', 'Search places');
  expect(screen).toHavePathname('/search');
  await press('button', 'Back');
  await press('button', 'Filters');
  expect(await screen.findByRole('radio', { name: 'Waterfall' })).toBeOnTheScreen();
  await act(async () => undefined);
});
