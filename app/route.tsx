/**
 * @file route.tsx
 * @description The route through the chosen stops as text, with estimated times and links to
 *   navigation apps. The map is theirs.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module app/route
 */
import { Redirect } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ApiErrorState } from '@/components/ApiErrorState';
import { MapCredit } from '@/components/MapCredit';
import {
  Backdrop,
  BackIcon,
  Panel,
  IconCircleButton,
  PrimaryButton,
  SectionHeader,
  Skeleton,
} from '@/components/ui';
import { RouteLinks, RouteSummary, RouteTimeline, useRoutes } from '@/features/routes';
import { useWeatherSummaries, WeatherCredit } from '@/features/weather';
import { formatTime } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { useGoBack } from '@/lib/useGoBack';
import { useRouteRequest } from '@/stores/routeRequest';
import { isUpcoming, useTripDraft } from '@/stores/tripDraft';

export default function RouteScreen() {
  const { t } = useTranslation();
  const goBack = useGoBack();
  const { top, bottom } = useSafeAreaInsets();
  const request = useRouteRequest((state) => state.request);
  const setOrder = useTripDraft((state) => state.setOrder);
  const [isOrderKept, setIsOrderKept] = useState(false);
  const { data, error, refetch, isFetching } = useRoutes(request);

  const route = data?.routes[0];
  const stops = useMemo(() => {
    const all = request?.stops ?? [];
    const between = all.slice(1, -1);
    const order = route?.stop_order ?? [];
    return order.length === between.length && between.length > 0
      ? [...all.slice(0, 1), ...order.flatMap((index) => between[index] ?? []), ...all.slice(-1)]
      : all;
  }, [request, route]);

  const points = route
    ? stops.map(({ position }, index) => {
        const time = index > 0 ? route.legs[index - 1]?.eta : data?.departure_time;
        // A forecast has no past, and the route can stay open for hours.
        return time && isUpcoming(time) ? { ...position, time } : position;
      })
    : [];
  const { summaryOf } = useWeatherSummaries(points);
  const weather = points.map(summaryOf);

  // Opened by a link, or after a restart.
  if (!request) return <Redirect href="/trip" />;

  const isReordered = stops.some((stop, index) => stop !== request.stops[index]);

  return (
    <View className="flex-1">
      <Backdrop />
      <View className="px-screen" style={{ paddingTop: top + 16 }}>
        <IconCircleButton tone="plain" icon={BackIcon} label={t('common.back')} onPress={goBack} />
      </View>
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingTop: 16, paddingBottom: bottom + 24 }}
      >
        {data && route ? (
          <View className="gap-6 px-screen">
            <View className="gap-3">
              <View>
                <SectionHeader
                  title={t('route.title')}
                  action={{ label: t('route.refresh'), onPress: () => void refetch() }}
                />
                <Text className="font-medium text-caption text-on-surface-variant">
                  {t('route.updated', { time: formatTime(data.computed_at) })}
                </Text>
              </View>
              <RouteSummary route={route} />
            </View>
            <View>
              <SectionHeader title={t('route.stops')} />
              <Panel tone="surface" className="rounded-card" contentClassName="p-4">
                <RouteTimeline
                  route={route}
                  departure={data.departure_time}
                  stops={stops}
                  weather={weather}
                />
              </Panel>
              {weather.includes(null) ? (
                <Text className="pt-3 font-medium text-caption text-on-surface-variant">
                  {t('route.noForecast')}
                </Text>
              ) : null}
              {weather.some(Boolean) ? <WeatherCredit /> : null}
            </View>
            <MapCredit />
            {request.isDraft && isReordered ? (
              <PrimaryButton
                variant="secondary"
                label={t(isOrderKept ? 'route.orderKept' : 'route.keepOrder')}
                isDisabled={isOrderKept}
                onPress={() => {
                  setOrder(stops.map(({ key }) => key));
                  setIsOrderKept(true);
                }}
              />
            ) : null}
            <RouteLinks stops={stops} travelMode={request.travelMode} />
          </View>
        ) : error && !isFetching ? (
          <ApiErrorState error={error} onRetry={refetch} />
        ) : (
          <View
            accessible
            accessibilityLabel={t('common.loading')}
            aria-busy
            className="gap-5 px-screen"
          >
            <Skeleton className="h-24 rounded-card" />
            <Skeleton className="h-12 rounded-panel" />
            <Skeleton className="h-12 rounded-panel" />
          </View>
        )}
      </ScrollView>
    </View>
  );
}
