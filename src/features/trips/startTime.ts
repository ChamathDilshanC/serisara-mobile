/**
 * @file startTime.ts
 * @description The times at which a trip can start: quarters of an hour within the days that the forecast covers.
 * @author ChamathDilshanC
 * @created 2026-12-21
 * @lastModified 2026-12-21
 * @module features/trips/startTime
 */

import { formatDate, formatTime } from '@/lib/format';

export interface StartTime {
  /** The day in Sri Lanka, "2026-12-22". */
  date: string;
  hour: number;
  minute: number;
}

export const HOURS = Array.from({ length: 24 }, (_, hour) => hour);
export const MINUTES = [0, 15, 30, 45];

const QUARTER_MS = 15 * 60_000;
const DAY_MS = 24 * 3_600_000;
/** Today and nine more. The forecast ends after about that time. */
const DAYS = 10;

/** "08" */
export const twoDigits = (value: number) => String(value).padStart(2, '0');

/** Sri Lanka has one time zone, so the offset never changes. */
const toTime = ({ date, hour, minute }: StartTime) =>
  Date.parse(`${date}T${twoDigits(hour)}:${twoDigits(minute)}:00+05:30`);

export const toIso = (start: StartTime) => new Date(toTime(start)).toISOString();

export const isOpen = (start: StartTime, now: number) => toTime(start) > now;

/** The quarter of an hour that a time lies in. */
export function toStart(time: number): StartTime {
  const [hour = 0, minute = 0] = formatTime(new Date(time).toISOString()).split(':').map(Number);
  return { date: formatDate(time), hour, minute: minute - (minute % 15) };
}

/** The next quarter of an hour if the time has passed. */
export const fit = (start: StartTime, now: number) =>
  isOpen(start, now) ? start : toStart(now + QUARTER_MS);

/** The days to choose from. Today is not one of them in its last quarter of an hour. */
export const startDays = (now: number) =>
  Array.from({ length: DAYS }, (_, day) => formatDate(now + day * DAY_MS)).filter((date) =>
    isOpen({ date, hour: 23, minute: 45 }, now),
  );
