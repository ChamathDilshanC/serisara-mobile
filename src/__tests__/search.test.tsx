/**
 * @file search.test.tsx
 * @description The search screen inside the real app, in mock mode.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-21
 * @module __tests__/search
 */
import { act, fireEvent, screen, userEvent, waitFor } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import { Linking } from 'react-native';

import { api, ApiError } from '@/lib/api';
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

test('typing finds our places and others, with the credits', async () => {
  const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue();
  await open();
  await type('kan');
  expect(await screen.findByRole('button', { name: 'Kandy, Central Province' })).toBeOnTheScreen();
  await press('link', 'Powered by Geoapify');
  await press('link', '© OpenStreetMap contributors');
  expect(openURL.mock.calls).toEqual([
    ['https://www.geoapify.com/'],
    ['https://www.openstreetmap.org/copyright'],
  ]);
  await type('hant');
  expect(await screen.findByRole('button', { name: /^Hanthana Range/ })).toBeOnTheScreen();
  expect(screen.queryByRole('button', { name: /^Temple/ })).toBeNull();
});

test('our places from the whole island come first, each once', async () => {
  await open();
  await type('gal');
  await screen.findByRole('button', { name: 'Galle, Southern Province' });
  // Galle Fort is more than 50 km from Kandy, so only the search by name knows it.
  const labels = screen.getAllByRole('button').map((button) => button.props.accessibilityLabel);
  expect(labels.filter((label) => /^Galle/.test(label))).toEqual([
    'Galle Fort, Galle',
    'Galle, Southern Province',
  ]);
  await press('button', 'Galle Fort, Galle');
  expect(useRecents.getState().items).toMatchObject([{ type: 'place', name: 'Galle Fort' }]);

  await press('button', 'Back');
  await type('hanthana');
  await waitFor(() => expect(screen.queryByText('Galle, Southern Province')).toBeNull());
  expect(await screen.findAllByRole('button', { name: /^Hanthana Range/ })).toHaveLength(1);
});

test('filters also apply to our places that are further away', async () => {
  useFilters.getState().change({ distance: 25 });
  await open();
  await type('gal');
  expect(await screen.findByRole('button', { name: 'Galle, Southern Province' })).toBeVisible();
  expect(screen.queryByRole('button', { name: 'Galle Fort, Galle' })).toBeNull();
  await act(async () => useFilters.getState().change({ distance: 50, category: 'viewpoint' }));
  expect(await screen.findByRole('button', { name: 'Galle Fort, Galle' })).toBeOnTheScreen();
  await act(async () => useFilters.getState().change({ category: 'beach' }));
  expect(screen.queryByRole('button', { name: 'Galle Fort, Galle' })).toBeNull();
});

test('a Sinhala name finds our place', async () => {
  await open();
  await type('දළදා මාළිගාව');
  expect(await screen.findByRole('button', { name: /^Temple of the Tooth/ })).toBeOnTheScreen();
  expect(screen.queryByText(/English name/)).toBeNull();
});

test.each([
  ['මහනුවර', /^Try the English name/],
  ['கண்டி', /^Try the English name/],
  ['zzzz', /^Check the spelling/],
])('nothing found for %s gives the right advice', async (text, advice) => {
  const get = jest.spyOn(api, 'GET');
  await open();
  await type(text);
  // Not before the answer is there.
  expect(screen.queryByText('Nothing found')).toBeNull();
  expect(await screen.findByText(advice)).toBeOnTheScreen();
  expect(suggestionCalls(get)).toHaveLength(1);
});

test('asks once after a pause in typing, from three letters on', async () => {
  const get = jest.spyOn(api, 'GET');
  await open();
  for (const text of ['k', 'ka', 'kan']) await type(text);
  await press('button', 'Kandy, Central Province');
  expect(suggestionCalls(get)).toEqual([{ q: 'kan', language: 'en', lat: 7.291, lng: 80.636 }]);

  // The suggestion holds everything the next screen shows.
  expect(screen).toHavePathname('/places/found/mock-kandy');
  expect(await screen.findByRole('header', { name: 'Kandy' })).toBeOnTheScreen();
  expect(screen.getByText('Central Province')).toBeOnTheScreen();
  expect(get.mock.calls.map((call: unknown[]) => call[0])).not.toContain(
    '/v1/places/{provider_place_id}',
  );
});

test('two letters are not enough for a request', async () => {
  const get = jest.spyOn(api, 'GET');
  await open();
  await type('ka');
  await act(async () => jest.advanceTimersByTime(1000));
  expect(suggestionCalls(get)).toEqual([]);
});

test('remembers our places and the typed words', async () => {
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
