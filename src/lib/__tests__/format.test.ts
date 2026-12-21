/**
 * @file format.test.ts
 * @description Distances and times in words.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-21
 * @module lib/__tests__/format
 */
import {
  formatDay,
  formatDistance,
  formatDuration,
  formatMoment,
  formatNextTime,
  formatTime,
  formatWeekday,
} from '@/lib/format';
import { i18n } from '@/lib/i18n';

test.each([
  [42, '40 m'],
  [994, '990 m'],
  [996, '1 km'],
  [4240, '4.2 km'],
  [9940, '9.9 km'],
  [9960, '10 km'],
  [94_300, '94 km'],
])('%s metres are %s', (metres, text) => {
  expect(formatDistance(metres, i18n.t)).toBe(text);
});

test('a date has the same weekday in every time zone', () => {
  expect(formatWeekday('2026-12-21', i18n.t)).toBe('Monday');
  expect(formatWeekday('2026-12-27', i18n.t)).toBe('Sunday');
});

test('days are named as seen from Sri Lanka', () => {
  // Already Monday, the 21st, in Sri Lanka.
  const now = Date.parse('2026-12-20T20:00:00Z');
  const names = ['2026-12-21', '2026-12-22', '2027-01-04', '2027-01-05', '2026-12-20'].map((date) =>
    formatDay(date, i18n.t, now),
  );
  expect(names).toEqual(['Today', 'Tuesday 22', 'Monday 4', '2027-01-05', '2026-12-20']);
  expect(formatMoment('2026-12-21T18:29:00Z', i18n.t, now)).toBe('Today, 23:59');
});

test('a list of times names the day only when it changes', () => {
  const now = Date.parse('2026-12-21T03:00:00Z');
  const next = (iso: string, before: string) => formatNextTime(iso, before, i18n.t, now);
  expect(next('2026-12-21T18:29:00Z', '2026-12-21T04:00:00Z')).toBe('23:59');
  expect(next('2026-12-21T18:30:00Z', '2026-12-21T18:29:00Z')).toBe('Tuesday 22, 00:00');
  expect(next('2026-12-21T19:30:00Z', '2026-12-21T18:30:00Z')).toBe('01:00');
});

test('times are those of Sri Lanka', () => {
  expect(formatTime('2026-12-17T20:15:00Z')).toBe('01:45');
});

test.each([
  [5, '1 min'],
  [2100, '35 min'],
  [3590, '1 h'],
  [4800, '1 h 20 min'],
])('%s seconds are %s', (seconds, text) => {
  expect(formatDuration(seconds, i18n.t)).toBe(text);
});
