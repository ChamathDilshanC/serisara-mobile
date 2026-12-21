/**
 * @file format.test.ts
 * @description Texts made from numbers of the forecast.
 * @author ChamathDilshanC
 * @created 2026-12-21
 * @lastModified 2026-12-21
 * @module features/weather/__tests__/format
 */
import { i18n } from '@/lib/i18n';

import { describeRain, describeUv, formatTemperature, formatWeekday } from '../format';

const { t } = i18n;

beforeAll(() => i18n.changeLanguage('en'));

test('temperatures are whole degrees', () => {
  expect(formatTemperature(27.5, t)).toBe('28°');
  expect(formatTemperature(9.4, t)).toBe('9°');
});

test('rain has an amount and a plain word', () => {
  expect(describeRain({ rain_mm: 0, rain_level: 'none' }, t)).toBe('No rain');
  expect(describeRain({ rain_mm: 0.84, rain_level: 'light' }, t)).toBe('0.8 mm, Light rain');
  expect(describeRain({ rain_mm: 12, rain_level: 'heavy' }, t)).toBe('12 mm, Heavy rain');
});

test('a date has the same weekday in every time zone', () => {
  expect(formatWeekday('2026-12-21', t)).toBe('Monday');
  expect(formatWeekday('2026-12-27', t)).toBe('Sunday');
});

test.each([
  [0, '0, Low'],
  [2.6, '3, Moderate'],
  [6, '6, High'],
  [10.4, '10, Very high'],
  [12, '12, Extreme'],
])('UV index %d', (index, text) => {
  expect(describeUv(index, t)).toBe(text);
});
