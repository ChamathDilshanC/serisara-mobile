/**
 * @file WeatherBadge.tsx
 * @description The weather of a place in a list: a small icon and the temperature.
 * @author ChamathDilshanC
 * @created 2026-12-21
 * @lastModified 2026-12-23
 * @module features/weather/WeatherBadge
 */
import { Text, View } from 'react-native';

import type { Schemas } from '@/lib/api';
import { useTranslation } from '@/lib/i18n';
import { MAX_FONT_SCALE } from '@/theme/tokens';

import { formatTemperature } from './format';
import { WeatherIcon } from './WeatherIcon';

const ICON_SIZE = 32;

/** Name it in the label of the view around it with `describeSummary`. */
export function WeatherBadge({ summary }: { summary: Schemas['WeatherSummary'] }) {
  const { t } = useTranslation();
  return (
    <View aria-hidden className="flex-row items-center gap-2">
      <WeatherIcon
        condition={summary.condition}
        isDay={summary.is_day}
        size={ICON_SIZE}
        motion="once"
      />
      <Text
        maxFontSizeMultiplier={MAX_FONT_SCALE}
        className="font-label text-caption text-on-surface"
      >
        {formatTemperature(summary.temperature_c, t)}
      </Text>
    </View>
  );
}
