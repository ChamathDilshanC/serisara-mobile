/**
 * @file format.ts
 * @description Turns numbers and codes of the forecast into texts.
 * @author ChamathDilshanC
 * @created 2026-12-21
 * @lastModified 2026-12-21
 * @module features/weather/format
 */
import type { TFunction } from 'i18next';

import type { Schemas } from '@/lib/api';

import type { RainLevel } from './types';

export const formatTemperature = (celsius: number, t: TFunction) =>
  t('units.degrees', { value: Math.round(celsius) });

/** "2.4 mm" */
export const formatRain = (millimetres: number, t: TFunction) =>
  t('units.millimetres', { value: Number(millimetres.toFixed(1)) });

/** "2.4 mm, light rain" or "No rain". */
export function describeRain(rain: { rain_mm: number; rain_level: RainLevel }, t: TFunction) {
  const level = t(`weather.rain.${rain.rain_level}`);
  return rain.rain_level === 'none' ? level : `${formatRain(rain.rain_mm, t)}, ${level}`;
}

const WEEKDAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const;

/** Name of the weekday of a date like "2026-12-21". */
export const formatWeekday = (date: string, t: TFunction) =>
  t(`weekdays.${WEEKDAYS[new Date(date).getUTCDay()] ?? 'sun'}`);

/** The levels of the World Health Organization. */
const UV_LEVELS = [
  [3, 'low'],
  [6, 'moderate'],
  [8, 'high'],
  [11, 'veryHigh'],
] as const;

/** "7, high" */
export function describeUv(index: number, t: TFunction) {
  const value = Math.round(index);
  const level = UV_LEVELS.find(([below]) => value < below)?.[1] ?? 'extreme';
  return `${value}, ${t(`weather.uv.${level}`)}`;
}

/** "28°, Light rain" */
export const describeSummary = (
  { temperature_c, condition }: Pick<Schemas['WeatherSummary'], 'temperature_c' | 'condition'>,
  t: TFunction,
) => `${formatTemperature(temperature_c, t)}, ${t(`weather.conditions.${condition}`)}`;
