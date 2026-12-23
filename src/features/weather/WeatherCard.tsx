/**
 * @file WeatherCard.tsx
 * @description The weather of a place at a glance, on its own small sky. A tap opens everything
 *   about it.
 * @author ChamathDilshanC
 * @created 2026-12-21
 * @lastModified 2026-12-23
 * @module features/weather/WeatherCard
 */
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { FadeIn, ForwardIcon, RefreshIcon, Skeleton, SkyBackground } from '@/components/ui';
import type { Position } from '@/lib/geo';
import { useTranslation } from '@/lib/i18n';
import { colors, MAX_FONT_SCALE, shadow } from '@/theme/tokens';

import { formatTemperature } from './format';
import { useWeather } from './queries';
import { skyOf } from './sky';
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

const ICON_SIZE = 88;
const SMALL_ICON = 20;

export function WeatherCard({ title, position, stored }: WeatherCardProps) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const { data, isFetching, refetch } = useWeather(position);
  const weather = data ?? stored;

  if (!weather && isFetching) {
    return (
      <View accessible accessibilityLabel={t('common.loading')} aria-busy>
        <Skeleton className="h-32 rounded-card" />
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
        className="min-h-touch flex-row items-center gap-3 rounded-card border border-outline-variant bg-surface-container-low px-4 py-3 active:opacity-80"
      >
        <Text className="flex-1 font-medium text-caption text-on-surface-variant">
          {t('weather.unavailable')}
        </Text>
        <RefreshIcon color={colors['on-surface-variant']} size={SMALL_ICON} />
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
        // The name starts with the visible title, so that voice control finds the card by it.
        accessibilityLabel={[title, temperature, condition, range].filter(Boolean).join(', ')}
        accessibilityHint={t('weather.open')}
        onPress={() => setIsOpen(true)}
        style={shadow}
        className="overflow-hidden rounded-card active:opacity-90"
      >
        <SkyBackground sky={skyOf(current.condition, current.is_day)} />
        <View className="flex-row items-center gap-3 py-4 pl-5 pr-3">
          <View className="flex-1">
            <Text
              numberOfLines={1}
              maxFontSizeMultiplier={MAX_FONT_SCALE}
              className="font-medium text-caption text-on-dark"
            >
              {title}
            </Text>
            <Text
              maxFontSizeMultiplier={MAX_FONT_SCALE}
              className="font-body text-large text-on-dark"
            >
              {temperature}
            </Text>
            <Text className="font-label text-caption text-on-dark">{condition}</Text>
            {range ? <Text className="font-medium text-caption text-on-dark">{range}</Text> : null}
          </View>
          <WeatherIcon
            condition={current.condition}
            isDay={current.is_day}
            size={ICON_SIZE}
            motion="loop"
            isBare
          />
          <ForwardIcon color={colors['on-dark']} size={SMALL_ICON} />
        </View>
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
