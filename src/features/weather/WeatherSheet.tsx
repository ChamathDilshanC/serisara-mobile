/**
 * @file WeatherSheet.tsx
 * @description Everything about the weather of one place, on a full screen whose sky follows the
 *   weather: now, the next 24 hours, small facts and the next days.
 * @author ChamathDilshanC
 * @created 2026-12-21
 * @lastModified 2026-12-22
 * @module features/weather/WeatherSheet
 */
import { Modal, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  CloseIcon,
  GlassPanel,
  HumidityIcon,
  type Icon,
  IconCircleButton,
  RainIcon,
  SkyBackground,
  SunIcon,
  SunriseIcon,
  SunsetIcon,
  TemperatureIcon,
  WindIcon,
} from '@/components/ui';
import { formatTime } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { colors, MAX_FONT_SCALE } from '@/theme/tokens';

import { DayList } from './DayList';
import { describeRain, describeUv, formatTemperature } from './format';
import { HourList } from './HourList';
import { skyOf } from './sky';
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

const ICON_SIZE = 168;
const FACT_ICON_SIZE = 16;

function facts({ current, days }: Weather, t: ReturnType<typeof useTranslation>['t']): Fact[] {
  const list: Fact[] = [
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
    { icon: RainIcon, name: t('weather.rainfall'), value: describeRain(current, t) },
    {
      icon: TemperatureIcon,
      name: t('weather.feelsLike'),
      value: formatTemperature(current.feels_like_c, t),
    },
  ];
  if (current.uv_index !== null) {
    list.push({
      icon: SunIcon,
      name: t('weather.uvIndex'),
      value: describeUv(current.uv_index, t),
    });
  }
  const [today] = days;
  if (today) {
    list.push(
      { icon: SunriseIcon, name: t('weather.sunrise'), value: formatTime(today.sunrise) },
      { icon: SunsetIcon, name: t('weather.sunset'), value: formatTime(today.sunset) },
    );
  }
  return list;
}

function Part({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <GlassPanel tone="sky" className="rounded-card" contentClassName="gap-3 p-4">
      <Text accessibilityRole="header" className="font-label text-caption text-on-dark">
        {title}
      </Text>
      {children}
    </GlassPanel>
  );
}

export function WeatherSheet({ title, weather, isOpen, onClose }: WeatherSheetProps) {
  const { t } = useTranslation();
  const { top, bottom } = useSafeAreaInsets();
  const isReduced = useReducedMotion();
  const { current, hours, days, updated_at } = weather;
  const [today] = days;
  const temperature = formatTemperature(current.temperature_c, t);
  const condition = t(`weather.conditions.${current.condition}`);
  return (
    <Modal
      visible={isOpen}
      animationType={isReduced ? 'none' : 'slide'}
      presentationStyle="fullScreen"
      onRequestClose={onClose}
    >
      <View accessibilityViewIsModal className="flex-1">
        <SkyBackground sky={skyOf(current.condition, current.is_day)} />
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerClassName="gap-3 px-5"
          contentContainerStyle={{ paddingTop: top + 12, paddingBottom: bottom + 24 }}
        >
          <View className="flex-row items-center gap-3">
            <IconCircleButton
              tone="sky"
              icon={CloseIcon}
              label={t('common.close')}
              onPress={onClose}
            />
            <View className="flex-1 items-center">
              <Text
                accessibilityRole="header"
                numberOfLines={1}
                maxFontSizeMultiplier={MAX_FONT_SCALE}
                className="font-label text-label text-on-dark"
              >
                {title}
              </Text>
              <Text className="font-medium text-small text-on-dark">
                {t('weather.updated', { time: formatTime(updated_at) })}
              </Text>
            </View>
            {/* Balances the close button, so the title stays in the middle. */}
            <View className="w-touch" />
          </View>

          <View
            accessible
            accessibilityLabel={`${temperature}, ${condition}`}
            className="items-center pb-3"
          >
            <WeatherIcon
              condition={current.condition}
              isDay={current.is_day}
              size={ICON_SIZE}
              motion="loop"
              isBare
            />
            <Text
              maxFontSizeMultiplier={MAX_FONT_SCALE}
              className="font-body text-display text-on-dark"
            >
              {temperature}
            </Text>
            <Text className="font-heading text-heading text-on-dark">{condition}</Text>
            {today ? (
              <Text className="font-medium text-caption text-on-dark">
                {t('weather.highLow', {
                  high: formatTemperature(today.temperature_max_c, t),
                  low: formatTemperature(today.temperature_min_c, t),
                })}
              </Text>
            ) : null}
          </View>

          <Part title={t('weather.hours')}>
            <HourList hours={hours} />
          </Part>

          <View className="flex-row flex-wrap justify-between gap-y-3">
            {facts(weather, t).map(({ icon: IconComponent, name, value }) => (
              <View
                key={name}
                accessible
                accessibilityLabel={`${name}: ${value}`}
                className="w-[48.5%]"
              >
                <GlassPanel
                  tone="sky"
                  className="rounded-card"
                  contentClassName="min-h-[88px] gap-2 p-4"
                >
                  <View className="flex-row items-center gap-2">
                    <IconComponent color={colors['on-dark']} size={FACT_ICON_SIZE} />
                    <Text className="shrink font-medium text-small text-on-dark">{name}</Text>
                  </View>
                  <Text className="font-label text-label text-on-dark">{value}</Text>
                </GlassPanel>
              </View>
            ))}
          </View>

          <Part title={t('weather.days')}>
            <DayList days={days} />
          </Part>
          <WeatherCredit tone="sky" />
        </ScrollView>
      </View>
    </Modal>
  );
}
