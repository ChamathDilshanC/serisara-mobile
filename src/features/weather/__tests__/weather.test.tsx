/**
 * @file weather.test.tsx
 * @description The weather on the screen of a place.
 * @author ChamathDilshanC
 * @created 2026-12-21
 * @lastModified 2026-12-22
 * @module features/weather/__tests__/weather
 */
import { act, screen, userEvent, within } from '@testing-library/react-native';
import { router } from 'expo-router';
import { renderRouter } from 'expo-router/testing-library';
import LottieView from 'lottie-react-native';
import { AccessibilityInfo, Linking } from 'react-native';

import { api, ApiError, type Schemas } from '@/lib/api';
import { weatherAt } from '@/lib/api/mock/weather';
import { i18n } from '@/lib/i18n';

const ID = '00000000-0000-4000-8000-000000000001';
const DIYALUMA = weatherAt(6.73, 81.03);

/** Answers every request of the weather with the changed forecast. */
function mockWeather(change: Partial<Schemas['Weather']> = {}) {
  const get = api.GET;
  return jest.spyOn(api, 'GET').mockImplementation(((path: string, ...rest: never[]) =>
    path === '/v1/weather'
      ? Promise.resolve({
          data: { ...DIYALUMA, ...change },
          response: new Response(null, { status: 200 }),
        })
      : (get as (...all: unknown[]) => unknown)(path, ...rest)) as typeof api.GET);
}

/** The card is named by the place first, then the weather. */
const CARD = /^Diyaluma Falls, -?\d+°/;
const open = async () => {
  await renderRouter('./app', { initialUrl: `/places/${ID}` });
  return screen.findByRole('button', { name: CARD });
};
const animation = () => screen.getByTestId('animation', { includeHiddenElements: true });

afterEach(async () => {
  jest.restoreAllMocks();
  await act(async () => void (await i18n.changeLanguage('en')));
});

test('a place shows its weather with the credit, and guests see it too', async () => {
  const get = mockWeather({
    current: { ...DIYALUMA.current, temperature_c: 27.6, condition: 'light_rain' },
  });
  const card = await open();
  expect(card).toHaveAccessibleName('Diyaluma Falls, 28°, Light rain, High 28°, low 21°');
  expect(screen.getByRole('link', { name: 'MET Norway' })).toBeOnTheScreen();
  expect(screen.getByRole('link', { name: 'CC BY 4.0' })).toBeOnTheScreen();
  // The middle of an area, so that the server does not learn more than it needs.
  expect(get).toHaveBeenCalledWith(
    '/v1/weather',
    expect.objectContaining({ params: { query: { lat: 6.75, lng: 81.05 } } }),
  );
});

test('a tap opens hours, facts and days', async () => {
  mockWeather({
    current: {
      ...DIYALUMA.current,
      feels_like_c: 30.4,
      rain_mm: 2.44,
      rain_level: 'moderate',
      wind_kmh: 12.4,
      humidity_percent: 78,
      uv_index: 7.2,
    },
    days: DIYALUMA.days.map((day, index) => ({
      ...day,
      date: `2026-12-${21 + index}`,
      sunrise: '2026-12-21T06:14:00+05:30',
      sunset: '2026-12-21T18:02:00+05:30',
    })),
  });
  await userEvent.press(await open());
  for (const fact of [
    'Feels like: 30°',
    'Rainfall: 2.4 mm, Moderate rain',
    'Wind: 12 km/h',
    'Humidity: 78%',
    'UV index: 7, High',
    'Sunrise: 06:14',
    'Sunset: 18:02',
  ]) {
    expect(screen.getByLabelText(fact)).toBeOnTheScreen();
  }
  // The whole screen lies on the sky of the weather now, with the temperature in large.
  expect(screen.getAllByTestId(/^sky-/, { includeHiddenElements: true })).toHaveLength(2);
  expect(screen.getByLabelText(/^Now, /)).toBeOnTheScreen();
  expect(within(screen.getByLabelText(/^Today, /)).getByText('Today')).toBeOnTheScreen();
  // 22 December 2026.
  expect(screen.getByLabelText(/^Tuesday, /)).toBeOnTheScreen();
  await userEvent.press(screen.getByRole('button', { name: 'Close' }));
  expect(screen.queryByLabelText('Wind: 12 km/h')).toBeNull();
});

test('without a UV index the fact is left out', async () => {
  mockWeather({ current: { ...DIYALUMA.current, uv_index: null }, days: [] });
  await userEvent.press(await open());
  expect(screen.getByLabelText('Wind: 12 km/h')).toBeOnTheScreen();
  expect(screen.queryByText('UV index')).toBeNull();
  expect(screen.queryByText('Sunrise')).toBeNull();
});

test('without a forecast the place still works, and a tap asks again', async () => {
  const get = api.GET;
  let isDown = true;
  jest.spyOn(api, 'GET').mockImplementation(((path: string, ...rest: never[]) => {
    if (path === '/v1/weather' && isDown) {
      throw new ApiError({ type: 'weather_unavailable', status: 503, detail: 'No forecast.' });
    }
    return (get as (...all: unknown[]) => unknown)(path, ...rest);
  }) as typeof api.GET);
  await renderRouter('./app', { initialUrl: `/places/${ID}` });
  const notice = await screen.findByRole('button', {
    name: 'The weather is not available right now.',
  });
  expect(screen.getByRole('button', { name: 'Add to trip' })).toBeOnTheScreen();
  isDown = false;
  await userEvent.press(notice);
  expect(await screen.findByRole('button', { name: CARD })).toBeOnTheScreen();
});

test('the credit opens the page of the weather service', async () => {
  const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue();
  await open();
  await userEvent.press(screen.getByRole('link', { name: 'MET Norway' }));
  expect(openURL).toHaveBeenCalledWith('https://www.met.no/en');
});

test('the icon moves only while its screen is open', async () => {
  const pause = jest.spyOn(LottieView.prototype, 'pause').mockImplementation(() => undefined);
  const resume = jest.spyOn(LottieView.prototype, 'resume').mockImplementation(() => undefined);
  await open();
  expect(animation()).toHaveAccessibilityValue({ text: 'loops' });
  expect(pause).not.toHaveBeenCalled();
  await act(async () => router.push('/search'));
  expect(pause).toHaveBeenCalledTimes(1);
  expect(resume).not.toHaveBeenCalled();
  await act(async () => router.back());
  expect(resume).toHaveBeenCalledTimes(1);
});

test('with reduced motion the icon is a still picture', async () => {
  jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true);
  await open();
  expect(animation()).toHaveAccessibilityValue({ text: 'still at 0.3' });
});

test.each(['si', 'ta'])('has all its words in %s', async (language) => {
  mockWeather();
  await open();
  await act(async () => void (await i18n.changeLanguage(language)));
  await userEvent.press(await screen.findByRole('button', { name: CARD }));
  expect(screen.getByRole('header', { name: i18n.t('weather.hours') })).toBeOnTheScreen();
  expect(screen.queryByText(/weather\./)).toBeNull();
});
