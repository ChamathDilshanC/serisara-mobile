/**
 * @file DayList.tsx
 * @description The weather of the next days, with a bar that compares their temperatures.
 * @author ChamathDilshanC
 * @created 2026-12-21
 * @lastModified 2026-12-22
 * @module features/weather/DayList
 */
import { Text, View } from 'react-native';

import { formatWeekday } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';

import { describeRain, formatTemperature } from './format';
import type { Weather } from './types';
import { WeatherIcon } from './WeatherIcon';

const ICON_SIZE = 40;

export function DayList({ days }: { days: Weather['days'] }) {
  const { t } = useTranslation();
  const coldest = Math.min(...days.map((day) => day.temperature_min_c));
  const warmest = Math.max(...days.map((day) => day.temperature_max_c));
  const percent = (degrees: number) => `${(degrees / (warmest - coldest || 1)) * 100}%` as const;
  return (
    <View className="gap-4">
      {days.map((day, index) => {
        const name = index === 0 ? t('weekdays.today') : formatWeekday(day.date, t);
        const low = formatTemperature(day.temperature_min_c, t);
        const high = formatTemperature(day.temperature_max_c, t);
        const rain = describeRain(day, t);
        return (
          <View
            key={day.date}
            accessible
            accessibilityLabel={[
              name,
              t(`weather.conditions.${day.condition}`),
              t('weather.highLow', { high, low }),
              rain,
            ].join(', ')}
            className="flex-row items-center gap-3"
          >
            <WeatherIcon condition={day.condition} isDay size={ICON_SIZE} isBare />
            <View className="flex-1">
              <Text className="font-label text-label text-on-dark">{name}</Text>
              <Text className="font-medium text-caption text-on-dark">{rain}</Text>
            </View>
            <Text className="font-medium text-caption text-on-dark">{low}</Text>
            <View className="h-1 w-16 rounded-pill bg-glass-sky-edge">
              <View
                className="absolute h-1 rounded-pill bg-on-dark"
                style={{
                  left: percent(day.temperature_min_c - coldest),
                  right: percent(warmest - day.temperature_max_c),
                }}
              />
            </View>
            <Text className="font-label text-label text-on-dark">{high}</Text>
          </View>
        );
      })}
    </View>
  );
}
