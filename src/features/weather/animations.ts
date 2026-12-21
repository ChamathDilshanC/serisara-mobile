/**
 * @file animations.ts
 * @description The animated weather icons. Only the native app loads them.
 * @author ChamathDilshanC
 * @created 2026-12-21
 * @lastModified 2026-12-21
 * @module features/weather/animations
 */
import clearDay from '../../../assets/weather/clear-day.json';
import clearNight from '../../../assets/weather/clear-night.json';
import drizzle from '../../../assets/weather/drizzle.json';
import extremeRain from '../../../assets/weather/extreme-rain.json';
import fog from '../../../assets/weather/fog.json';
import mostlyClearDay from '../../../assets/weather/mostly-clear-day.json';
import mostlyClearNight from '../../../assets/weather/mostly-clear-night.json';
import overcast from '../../../assets/weather/overcast.json';
import partlyCloudyDay from '../../../assets/weather/partly-cloudy-day.json';
import partlyCloudyNight from '../../../assets/weather/partly-cloudy-night.json';
import rain from '../../../assets/weather/rain.json';
import thunderstorm from '../../../assets/weather/thunderstorms-rain.json';

import type { Condition } from './types';

const DAY = {
  clear: clearDay,
  mostly_clear: mostlyClearDay,
  partly_cloudy: partlyCloudyDay,
  cloudy: overcast,
  fog,
  light_rain: drizzle,
  rain,
  heavy_rain: extremeRain,
  thunderstorm,
} satisfies Record<Condition, unknown>;

/** Only a sky that shows the sun or the moon differs at night. */
const NIGHT = {
  ...DAY,
  clear: clearNight,
  mostly_clear: mostlyClearNight,
  partly_cloudy: partlyCloudyNight,
};

export const animationOf = (condition: Condition, isDay: boolean) =>
  (isDay ? DAY : NIGHT)[condition];
