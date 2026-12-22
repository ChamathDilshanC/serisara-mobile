/**
 * @file WeatherSheet.tsx
 * @description Everything about the weather of one place.
 * @author ChamathDilshanC
 * @created 2026-12-21
 * @lastModified 2026-12-21
 * @module features/weather/WeatherSheet
 */
import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

import {
  BottomSheet,
  HumidityIcon,
  type Icon,
  RainIcon,
  SunIcon,
  SunriseIcon,
  SunsetIcon,
  TemperatureIcon,
  WindIcon,
} from '@/components/ui';
import { formatTime } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { colors } from '@/theme/tokens';

import { DayList } from './DayList';
import { describeRain, describeUv, formatTemperature } from './format';
import { HourList } from './HourList';
import type { Weather } from './types';
import { WeatherCredit } from './WeatherCredit';
import { WeatherIcon } from './WeatherIcon';

interface WeatherSheetProps {
  /** Name of the place or area. */
  title: string;
  weather: Weather;
  isOpen: boolean;
  onClose: () => void;
}

interface Fact {
  icon: Icon;
  name: string;
  value: string;
}

const ICON_SIZE = 96;
const FACT_ICON_SIZE = 20;

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View className="gap-3">
      <Text accessibilityRole="header" className="font-heading text-heading text-ink">
        {title}
      </Text>
      {children}
    </View>
  );
}

function FactGrid({ weather: { current, days } }: { weather: Weather }) {
  const { t } = useTranslation();
  const facts: Fact[] = [
    {
      icon: TemperatureIcon,
      name: t('weather.feelsLike'),
      value: formatTemperature(current.feels_like_c, t),
    },
    { icon: RainIcon, name: t('weather.rainfall'), value: describeRain(current, t) },
    {
      icon: WindIcon,
      name: t('weather.wind'),
      value: t('units.kilometresPerHour', { value: Math.round(current.wind_kmh) }),
    },
    {
      icon: HumidityIcon,
      name: t('weather.humidity'),
      value: t('units.percent', { value: Math.round(current.humidity_percent) }),
    },
  ];
  if (current.uv_index !== null) {
    facts.push({
      icon: SunIcon,
      name: t('weather.uvIndex'),
      value: describeUv(current.uv_index, t),
    });
  }
  const [today] = days;
  if (today) {
    facts.push(
      { icon: SunriseIcon, name: t('weather.sunrise'), value: formatTime(today.sunrise) },
      { icon: SunsetIcon, name: t('weather.sunset'), value: formatTime(today.sunset) },
    );
  }
  return (
    <View className="flex-row flex-wrap gap-y-4">
      {facts.map(({ icon: IconComponent, name, value }) => (
        <View
          key={name}
          accessible
          accessibilityLabel={`${name}: ${value}`}
          className="w-1/2 flex-row items-center gap-3 pr-2"
        >
          <IconComponent color={colors.ink} size={FACT_ICON_SIZE} />
          <View className="flex-1">
            <Text className="font-medium text-caption text-muted">{name}</Text>
            <Text className="font-label text-label text-ink">{value}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

export function WeatherSheet({ title, weather, isOpen, onClose }: WeatherSheetProps) {
  const { t } = useTranslation();
  const { current, hours, days, updated_at } = weather;
  return (
    <BottomSheet isOpen={isOpen} title={title} closeLabel={t('common.close')} onClose={onClose}>
      <View className="gap-8">
        <View className="flex-row items-center gap-5">
          <WeatherIcon
            condition={current.condition}
            isDay={current.is_day}
            size={ICON_SIZE}
            motion="loop"
          />
          <View className="flex-1">
            <Text className="font-title text-title text-ink">
              {formatTemperature(current.temperature_c, t)}
            </Text>
            <Text className="font-body text-body text-ink">
              {t(`weather.conditions.${current.condition}`)}
            </Text>
            <Text className="font-medium text-caption text-muted">
              {t('weather.updated', { time: formatTime(updated_at) })}
            </Text>
          </View>
        </View>
        <Part title={t('weather.hours')}>
          <HourList hours={hours} />
        </Part>
        <Part title={t('weather.details')}>
          <FactGrid weather={weather} />
        </Part>
        <Part title={t('weather.days')}>
          <DayList days={days} />
        </Part>
        <WeatherCredit />
      </View>
    </BottomSheet>
  );
}
