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

/** "35 min", "2 h" or "1 h 20 min". Never less than one minute. */
export function formatDuration(seconds: number, t: TFunction) {
  const total = Math.max(1, Math.round(seconds / 60));
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  if (hours === 0) return t('units.minutes', { minutes });
  if (minutes === 0) return t('units.hours', { hours });
  return t('units.hoursMinutes', { hours, minutes });
}
