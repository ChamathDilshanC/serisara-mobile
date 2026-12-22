/**
 * @file types.ts
 * @description Types of the weather feature.
 * @author ChamathDilshanC
 * @created 2026-12-21
 * @lastModified 2026-12-22
 * @module features/weather/types
 */
import type { Schemas } from '@/lib/api';

export type Weather = Schemas['Weather'];
export type Condition = Schemas['Condition'];
export type RainLevel = Schemas['RainLevel'];

export interface WeatherIconProps {
  condition: Condition;
  isDay: boolean;
  size: number;
  /**
   * `loop` moves while the screen is open, `once` moves a single time, `still` never moves. With
   * reduced motion every icon is still.
   */
  motion?: 'loop' | 'once' | 'still';
  /** Without the blue tile behind it, for icons on a sky. */
  isBare?: boolean;
}
