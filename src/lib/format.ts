/**
 * @file format.ts
 * @description Distances and times in words, in the language of the app.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-21
 * @module lib/format
 */
import type { TFunction } from 'i18next';

/** "850 m", "4.2 km", "5 km" or "94 km". */
export function formatDistance(metres: number, t: TFunction) {
  if (metres < 995) return t('units.metres', { value: Math.round(metres / 10) * 10 });
  const kilometres = metres / 1000;
  return t('units.kilometres', {
    value: kilometres < 9.95 ? Number(kilometres.toFixed(1)) : Math.round(kilometres),
  });
}

/** Sri Lanka has one time zone and no summer time. */
const COLOMBO_OFFSET_MS = 5.5 * 3_600_000;

/** Time of day in Sri Lanka, "14:05", also if the device uses another time zone. */
export function formatTime(iso: string) {
  return new Date(Date.parse(iso) + COLOMBO_OFFSET_MS).toISOString().slice(11, 16);
}

/** The day in Sri Lanka, "2026-12-21". */
export function formatDate(time: number) {
  return new Date(time + COLOMBO_OFFSET_MS).toISOString().slice(0, 10);
}

const WEEKDAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const;

/** Name of the weekday of a date like "2026-12-21". */
export const formatWeekday = (date: string, t: TFunction) =>
  t(`weekdays.${WEEKDAYS[new Date(date).getUTCDay()] ?? 'sun'}`);

const DAY_MS = 24 * 3_600_000;
/** After that, the number of a day could mean the next month. */
const NEAR_DAYS = 14;

/** "Today", "Tuesday 22" or, if it is over or far away, "2026-12-22". Takes such a date. */
export function formatDay(date: string, t: TFunction, now = Date.now()) {
  const days = (Date.parse(date) - Date.parse(formatDate(now))) / DAY_MS;
  if (days === 0) return t('weekdays.today');
  if (days < 0 || days > NEAR_DAYS) return date;
  return `${formatWeekday(date, t)} ${Number(date.slice(8))}`;
}

/** "Today, 14:05" or "Tuesday 22, 14:05". */
export const formatMoment = (iso: string, t: TFunction, now = Date.now()) =>
  `${formatDay(formatDate(Date.parse(iso)), t, now)}, ${formatTime(iso)}`;

/** "14:05", with the day only if it is not that of the time before. */
export const formatNextTime = (iso: string, before: string, t: TFunction, now = Date.now()) =>
  formatDate(Date.parse(iso)) === formatDate(Date.parse(before))
    ? formatTime(iso)
    : formatMoment(iso, t, now);

/** "35 min", "2 h" or "1 h 20 min". Never less than one minute. */
export function formatDuration(seconds: number, t: TFunction) {
  const total = Math.max(1, Math.round(seconds / 60));
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  if (hours === 0) return t('units.minutes', { minutes });
  if (minutes === 0) return t('units.hours', { hours });
  return t('units.hoursMinutes', { hours, minutes });
}
