/**
 * @file RouteTimeline.tsx
 * @description Departure and arrival time of every stop, as text. Also the alternative to the map
 *   for screen readers.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module features/routes/RouteTimeline
 */
import { Text, View } from 'react-native';

import { formatDistance, formatDuration, formatTime } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { type DraftStop, nameOf } from '@/stores/tripDraft';

import type { Route } from './useRoutes';

interface RouteTimelineProps {
  route: Route;
  departure: string;
  /** In the order of the route. */
  stops: DraftStop[];
}

export function RouteTimeline({ route, departure, stops }: RouteTimelineProps) {
  const { t } = useTranslation();
  return (
    <View>
      {stops.map((stop, index) => {
        const leg = route.legs[index - 1];
        const time = leg
          ? t('route.arrive', { time: formatTime(leg.eta) })
          : t('route.depart', { time: formatTime(departure) });
        const way = leg
          ? `${formatDuration(leg.duration_s, t)} · ${formatDistance(leg.distance_m, t)}`
          : null;
        const isBetween = index > 0 && index < stops.length - 1;
        const stay =
          isBetween && stop.dwellMinutes > 0
            ? t('trip.stay', { time: formatDuration(stop.dwellMinutes * 60, t) })
            : null;
        return (
          <View key={stop.key} accessible>
            {way ? (
              <View className="flex-row items-center gap-4">
                <View className="w-8 items-center">
                  <View className="h-10 w-px bg-line" />
                </View>
                <Text className="font-medium text-caption text-muted">{way}</Text>
              </View>
            ) : null}
            <View className="flex-row items-center gap-4">
              <View className="h-8 w-8 items-center justify-center rounded-pill bg-ink">
                <Text maxFontSizeMultiplier={1} className="font-medium text-caption text-on-dark">
                  {index + 1}
                </Text>
              </View>
              <View className="flex-1 py-1">
                <Text className="font-label text-label text-ink">{nameOf(stop)}</Text>
                <Text className="font-medium text-caption text-muted">
                  {[time, stay].filter(Boolean).join(' · ')}
                </Text>
              </View>
            </View>
          </View>
        );
      })}
    </View>
  );
}
