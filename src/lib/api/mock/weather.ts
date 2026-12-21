/**
 * @file weather.ts
 * @description Invented weather for mock mode. The same area always has the same weather.
 * @author ChamathDilshanC
 * @created 2026-12-21
 * @lastModified 2026-12-21
 * @module lib/api/mock/weather
 */
import type { Schemas } from '../client';

type Condition = Schemas['Condition'];
type RainLevel = Schemas['RainLevel'];

const HOUR_MS = 3_600_000;
const COLOMBO_OFFSET_MS = 5.5 * HOUR_MS;

const SKIES: [Condition, number, RainLevel][] = [
  ['mostly_clear', 0, 'none'],
  ['partly_cloudy', 0, 'none'],
  ['light_rain', 0.8, 'light'],
  ['rain', 3.2, 'moderate'],
  ['cloudy', 0, 'none'],
  ['thunderstorm', 9.4, 'heavy'],
  ['clear', 0, 'none'],
];

/** The time in Sri Lanka as the API writes it, "2026-12-21T14:00:00+05:30". */
const toLocal = (time: number) =>
  `${new Date(time + COLOMBO_OFFSET_MS).toISOString().slice(0, 19)}+05:30`;

const hourOfDay = (time: number) => new Date(time + COLOMBO_OFFSET_MS).getUTCHours();

function sky(index: number) {
  const [condition, rain_mm, rain_level] = SKIES[index % SKIES.length] ?? ['clear', 0, 'none'];
  return { condition, rain_mm, rain_level };
}

/** Changes every three hours and from one area to the next. */
function hourAt(lat: number, lng: number, time: number): Schemas['WeatherHour'] {
  const hour = hourOfDay(time);
  const area = Math.round(lat * 20) + Math.round(lng * 20);
  // Cooler in the hill country, warmest at two in the afternoon.
  const isHigh = lat > 6.6 && lat < 7.4 && lng > 80.5 && lng < 81.2;
  const warmth = 3 * Math.cos(((hour - 14) / 24) * 2 * Math.PI);
  return {
    time: toLocal(time),
    is_day: hour >= 6 && hour < 18,
    temperature_c: Number(((isHigh ? 20 : 27) + warmth).toFixed(1)),
    ...sky(area + Math.floor(hour / 3)),
  };
}

/** The weather now at each point, or at the time somebody will be there. */
export function summariesAt({
  points,
}: Schemas['WeatherSummariesRequest']): Schemas['WeatherSummariesResponse'] {
  return {
    summaries: points.map(({ lat, lng, time }) => ({
      ...hourAt(lat, lng, time ? Date.parse(time) : Date.now()),
      hours: 1,
    })),
  };
}

/** The whole forecast for one point. */
export function weatherAt(lat: number, lng: number): Schemas['Weather'] {
  // Sri Lanka is half an hour off, so its full hours begin at half past in UTC.
  const start =
    Math.floor((Date.now() + COLOMBO_OFFSET_MS) / HOUR_MS) * HOUR_MS - COLOMBO_OFFSET_MS;
  const hours = Array.from({ length: 24 }, (_, index) => hourAt(lat, lng, start + index * HOUR_MS));
  const [now = hourAt(lat, lng, start)] = hours;
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = toLocal(start + index * 24 * HOUR_MS).slice(0, 10);
    return {
      date,
      ...sky(index),
      temperature_min_c: 21 + (index % 3),
      temperature_max_c: 28 + (index % 4),
      uv_index_max: index < 3 ? 11 : null,
      sunrise: `${date}T06:14:00+05:30`,
      sunset: `${date}T18:02:00+05:30`,
    };
  });
  return {
    updated_at: toLocal(start),
    current: {
      ...now,
      feels_like_c: now.temperature_c + 2,
      wind_kmh: 12.4,
      humidity_percent: 78,
      uv_index: now.is_day ? 7.2 : 0,
    },
    hours,
    days,
  };
}
