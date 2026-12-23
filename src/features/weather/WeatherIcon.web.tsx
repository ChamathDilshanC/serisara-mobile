/**
 * @file WeatherIcon.web.tsx
 * @description Still icon of the weather for the browser, where the animations would need another library.
 * @author ChamathDilshanC
 * @created 2026-12-21
 * @lastModified 2026-12-23
 * @module features/weather/WeatherIcon.web
 */
import {
  CloudIcon,
  CloudMoonIcon,
  CloudSunIcon,
  DrizzleIcon,
  FogIcon,
  HeavyRainIcon,
  type Icon,
  MoonIcon,
  RainIcon,
  SunIcon,
  ThunderstormIcon,
} from '@/components/ui';
import { colors } from '@/theme/tokens';

import { SkyTile } from './SkyTile';
import type { Condition, WeatherIconProps } from './types';

const DAY: Record<Condition, Icon> = {
  clear: SunIcon,
  mostly_clear: CloudSunIcon,
  partly_cloudy: CloudSunIcon,
  cloudy: CloudIcon,
  fog: FogIcon,
  light_rain: DrizzleIcon,
  rain: RainIcon,
  heavy_rain: HeavyRainIcon,
  thunderstorm: ThunderstormIcon,
};
const NIGHT = {
  ...DAY,
  clear: MoonIcon,
  mostly_clear: CloudMoonIcon,
  partly_cloudy: CloudMoonIcon,
};

const ICON_OF_TILE = 0.6;

export function WeatherIcon({ condition, isDay, size, isBare = false }: WeatherIconProps) {
  const IconComponent = (isDay ? DAY : NIGHT)[condition];
  if (isBare) return <IconComponent color={colors['on-dark']} size={size * ICON_OF_TILE} />;
  return (
    <SkyTile isDay={isDay} size={size}>
      <IconComponent
        color={isDay ? colors['on-surface'] : colors['on-dark']}
        size={size * ICON_OF_TILE}
      />
    </SkyTile>
  );
}
