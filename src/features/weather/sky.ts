/**
 * @file sky.ts
 * @description Which sky lies behind a forecast: rain whenever it rains, night after sunset,
 *   grey when it is cloudy or foggy, and blue otherwise.
 * @author ChamathDilshanC
 * @created 2026-12-22
 * @lastModified 2026-12-22
 * @module features/weather/sky
 */
import type { Sky } from '@/components/ui';

import type { Condition } from './types';

const RAINY: ReadonlySet<Condition> = new Set(['light_rain', 'rain', 'heavy_rain', 'thunderstorm']);
const GREY: ReadonlySet<Condition> = new Set(['cloudy', 'fog']);

export function skyOf(condition: Condition, isDay: boolean): Sky {
  if (RAINY.has(condition)) return 'rain';
  if (!isDay) return 'night';
  if (GREY.has(condition)) return 'cloudy';
  return 'sunny';
}
