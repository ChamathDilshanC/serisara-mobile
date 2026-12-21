/**
 * @file startTime.test.ts
 * @description Tests of the times at which a trip can start.
 * @author ChamathDilshanC
 * @created 2026-12-21
 * @lastModified 2026-12-21
 * @module features/trips/__tests__/startTime.test
 */

import { fit, isOpen, startDays, toIso, toStart } from '../startTime';

/** 14:07 on Monday, the 21st, in Sri Lanka. */
const NOW = Date.parse('2026-12-21T08:37:00Z');

test('offers today and the nine days after it', () => {
  const days = startDays(NOW);
  expect(days).toHaveLength(10);
  expect([days[0], days[9]]).toEqual(['2026-12-21', '2026-12-30']);
});

test('does not offer today when its last quarter of an hour has begun', () => {
  expect(startDays(Date.parse('2026-12-21T23:44:00+05:30'))[0]).toBe('2026-12-21');
  expect(startDays(Date.parse('2026-12-21T23:45:00+05:30'))[0]).toBe('2026-12-22');
});

test('a time that has passed becomes the next quarter of an hour', () => {
  const morning = { date: '2026-12-21', hour: 8, minute: 0 };
  expect(fit(morning, NOW)).toEqual({ date: '2026-12-21', hour: 14, minute: 15 });
  expect(isOpen(fit(morning, NOW), NOW)).toBe(true);
  const tomorrow = { ...morning, date: '2026-12-22' };
  expect(fit(tomorrow, NOW)).toBe(tomorrow);
});

test('times are those of Sri Lanka', () => {
  const start = { date: '2026-12-22', hour: 5, minute: 15 };
  expect(toIso(start)).toBe('2026-12-21T23:45:00.000Z');
  expect(toStart(Date.parse('2026-12-21T23:52:00Z'))).toEqual(start);
});
