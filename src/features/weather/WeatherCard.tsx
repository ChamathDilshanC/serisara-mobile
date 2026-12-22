/**
 * @file WeatherCard.tsx
 * @description The weather of a place at a glance. A tap opens everything about it.
 * @author ChamathDilshanC
 * @created 2026-12-21
 * @lastModified 2026-12-21
 * @module features/weather/WeatherCard
 */
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { FadeIn, ForwardIcon, RefreshIcon, Skeleton } from '@/components/ui';
import type { Position } from '@/lib/geo';
import { useTranslation } from '@/lib/i18n';
import { colors, MAX_FONT_SCALE } from '@/theme/tokens';

import { formatTemperature } from './format';
import { useWeather } from './queries';
import type { Weather } from './types';
import { WeatherCredit } from './WeatherCredit';
import { WeatherIcon } from './WeatherIcon';
import { WeatherSheet } from './WeatherSheet';

interface WeatherCardProps {
  /** Name of the place or area, the title of the panel that opens. */
  title: string;
  position: Position;
  /** Shown if there is no newer forecast. */
  stored?: Weather | null;
}

const ICON_SIZE = 64;
const SMALL_ICON = 20;

export function WeatherCard({ title, position, stored }: WeatherCardProps) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const { data, isFetching, refetch } = useWeather(position);
  const weather = data ?? stored;

  if (!weather && isFetching) {
    return (
      <View accessible accessibilityLabel={t('common.loading')} aria-busy>
        <Skeleton className="h-24 rounded-panel" />
      </View>
    );
  }
  if (!weather) {
    // The rest of the screen works without it, so this stays small.
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityHint={t('common.retry')}
        onPress={() => void refetch()}
        className="min-h-touch flex-row items-center gap-3 rounded-panel bg-surface-soft px-4 py-3 active:opacity-80"
      >
        <Text className="flex-1 font-medium text-caption text-muted">
          {t('weather.unavailable')}
        </Text>
        <RefreshIcon color={colors.muted} size={SMALL_ICON} />
      </Pressable>
    );
  }

  const { current, days } = weather;
  const [today] = days;
  const temperature = formatTemperature(current.temperature_c, t);
  const condition = t(`weather.conditions.${current.condition}`);
  const range = today
    ? t('weather.highLow', {
        high: formatTemperature(today.temperature_max_c, t),
        low: formatTemperature(today.temperature_min_c, t),
      })
    : null;
  return (
    <FadeIn>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={[t('weather.title'), temperature, condition, range]
          .filter(Boolean)
          .join(', ')}
        accessibilityHint={t('weather.open')}
        onPress={() => setIsOpen(true)}
        className="flex-row items-center gap-4 rounded-panel bg-surface-soft p-4 active:opacity-80"
      >
        <WeatherIcon
          condition={current.condition}
          isDay={current.is_day}
          size={ICON_SIZE}
          motion="loop"
        />
        <View className="flex-1">
          <Text
            maxFontSizeMultiplier={MAX_FONT_SCALE}
            className="font-heading text-heading text-ink"
          >
            {temperature}
          </Text>
          <Text className="font-medium text-caption text-ink">{condition}</Text>
          {range ? <Text className="font-medium text-caption text-muted">{range}</Text> : null}
        </View>
        <ForwardIcon color={colors.muted} size={SMALL_ICON} />
      </Pressable>
      <WeatherCredit />
      <WeatherSheet
        title={title}
        weather={weather}
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
      />
    </FadeIn>
  );
}
