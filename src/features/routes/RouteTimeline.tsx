/**
 * @file RouteTimeline.tsx
 * @description Departure and arrival time of every stop.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module features/routes/RouteTimeline
 */
import type { TFunction } from 'i18next';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { FadeIn } from '@/components/ui';
import { describeSummary, formatRain, WeatherBadge } from '@/features/weather';
import type { Schemas } from '@/lib/api';
import { formatDistance, formatDuration, formatNextTime } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { type DraftStop, nameOf } from '@/stores/tripDraft';

import type { Route } from './useRoutes';

interface RouteTimelineProps {
  route: Route;
  departure: string;
  /** In the order of the route. */
  stops: DraftStop[];
  /** At the time of each stop. Undefined while it loads, null without a forecast. */
  weather: (Schemas['WeatherSummary'] | null | undefined)[];
}

/** "0.8 mm". Far ahead the forecast only has the rain of six hours, which would look like too much. */
const describeStopRain = (summary: Schemas['WeatherSummary'], t: TFunction) =>
  summary.hours === 1 && summary.rain_mm > 0 ? formatRain(summary.rain_mm, t) : null;

export function RouteTimeline({ route, departure, stops, weather }: RouteTimelineProps) {
  const { t } = useTranslation();
  const [today] = useState(() => new Date().toISOString());
  const times = [departure, ...route.legs.map(({ eta }) => eta)];
  return (
    <View>
      {stops.map((stop, index) => {
        const leg = route.legs[index - 1];
        const clock = formatNextTime(times[index] ?? departure, times[index - 1] ?? today, t);
        const time = t(leg ? 'route.arrive' : 'route.depart', { time: clock });
        const way = leg
          ? `${formatDuration(leg.duration_s, t)} · ${formatDistance(leg.distance_m, t)}`
          : null;
        const isBetween = index > 0 && index < stops.length - 1;
        const stay =
          isBetween && stop.dwellMinutes > 0
            ? t('trip.stay', { time: formatDuration(stop.dwellMinutes * 60, t) })
            : null;
        const summary = weather[index];
        const rain = summary && describeStopRain(summary, t);
        const details = [time, stay].filter(Boolean).join(' · ');
        return (
          <View
            key={stop.key}
            accessible
            accessibilityLabel={[
              way,
              nameOf(stop),
              details,
              summary ? describeSummary(summary, t) : null,
              rain,
            ]
              .filter(Boolean)
              .join(', ')}
          >
            {way ? (
              <View className="flex-row items-center gap-4">
                <View className="w-8 items-center">
                  {/* Dashed borders on one side only are not drawn on iOS. */}
                  <View className="h-10 w-0.5 rounded-pill bg-outline-variant" />
                </View>
                <Text className="font-medium text-caption text-on-surface-variant">{way}</Text>
              </View>
            ) : null}
            <View className="flex-row items-center gap-4">
              <View
                className={`h-8 w-8 items-center justify-center rounded-pill ${
                  index === 0
                    ? 'bg-primary'
                    : index === stops.length - 1
                      ? 'bg-stop'
                      : 'bg-secondary'
                }`}
              >
                <Text maxFontSizeMultiplier={1} className="font-medium text-caption text-on-dark">
                  {index + 1}
                </Text>
              </View>
              <View className="flex-1 py-1">
                <Text className="font-label text-label text-on-surface">{nameOf(stop)}</Text>
                <Text className="font-medium text-caption text-on-surface-variant">{details}</Text>
                {summary ? (
                  <Text className="font-medium text-caption text-on-surface-variant">
                    {[t(`weather.conditions.${summary.condition}`), rain]
                      .filter(Boolean)
                      .join(' · ')}
                  </Text>
                ) : null}
              </View>
              {summary ? (
                <FadeIn>
                  <WeatherBadge summary={summary} />
                </FadeIn>
              ) : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}
