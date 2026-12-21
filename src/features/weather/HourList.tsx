/**
 * @file HourList.tsx
 * @description The weather of the next 24 hours, side by side.
 * @author ChamathDilshanC
 * @created 2026-12-21
 * @lastModified 2026-12-21
 * @module features/weather/HourList
 */
import { ScrollView, Text, View } from 'react-native';

import { formatTime } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';

import { describeRain, formatRain, formatTemperature } from './format';
import type { Weather } from './types';
import { WeatherIcon } from './WeatherIcon';

const ICON_SIZE = 44;

export function HourList({ hours }: { hours: Weather['hours'] }) {
  const { t } = useTranslation();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-3">
      {hours.map((hour, index) => {
        const time = index === 0 ? t('weather.now') : formatTime(hour.time);
        const temperature = formatTemperature(hour.temperature_c, t);
        const condition = t(`weather.conditions.${hour.condition}`);
        return (
          <View
            key={hour.time}
            accessible
            accessibilityLabel={[time, temperature, condition, describeRain(hour, t)].join(', ')}
            className="min-w-[60px] items-center gap-1"
          >
            <Text className="font-medium text-caption text-muted">{time}</Text>
            <WeatherIcon condition={hour.condition} isDay={hour.is_day} size={ICON_SIZE} />
            <Text className="font-label text-label text-ink">{temperature}</Text>
            <Text className="font-medium text-caption text-muted">
              {hour.rain_level === 'none' ? '–' : formatRain(hour.rain_mm, t)}
            </Text>
          </View>
        );
      })}
    </ScrollView>
  );
}
