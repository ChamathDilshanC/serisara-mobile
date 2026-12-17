/**
 * @file route.tsx
 * @description Routes through the chosen stops, with traffic, arrival times and links to
 *   navigation apps.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module app/route
 */
import { Redirect } from 'expo-router';
import { useMemo, useState } from 'react';
import { Linking, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ApiErrorState } from '@/components/ApiErrorState';
import { GoogleMapsCredit } from '@/components/GoogleMapsCredit';
import {
  BackIcon,
  IconCircleButton,
  NavigationIcon,
  PrimaryButton,
  SectionHeader,
  Skeleton,
} from '@/components/ui';
import { RouteCards, RouteMap, RouteTimeline, TrafficLegend, useRoutes } from '@/features/routes';
import { formatTime } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { hasGoogleMap } from '@/lib/maps';
import { googleMapsUrl, wazeUrl } from '@/lib/navigation';
import { useGoBack } from '@/lib/useGoBack';
import { useRouteRequest } from '@/stores/routeRequest';
import { useTripDraft } from '@/stores/tripDraft';

const MAP_OF_WINDOW = 0.45;

export default function RouteScreen() {
  const { t } = useTranslation();
  const goBack = useGoBack();
  const { top, bottom } = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const request = useRouteRequest((state) => state.request);
  const setOrder = useTripDraft((state) => state.setOrder);
  const [chosenId, setChosenId] = useState<string | null>(null);
  const [isOrderKept, setIsOrderKept] = useState(false);
  const { data, error, refetch, isFetching } = useRoutes(request);

  const route = data?.routes.find(({ id }) => id === chosenId) ?? data?.routes[0];
  const stops = useMemo(() => {
    const all = request?.stops ?? [];
    const between = all.slice(1, -1);
    const order = route?.stop_order ?? [];
    return order.length === between.length && between.length > 0
      ? [...all.slice(0, 1), ...order.flatMap((index) => between[index] ?? []), ...all.slice(-1)]
      : all;
  }, [request, route]);

  // Opened by a link, or after a restart.
  if (!request) return <Redirect href="/trip" />;

  const destination = stops.at(-1);
  const isReordered = stops.some((stop, index) => stop !== request.stops[index]);
  const isMotorised = request.travelMode === 'DRIVE' || request.travelMode === 'TWO_WHEELER';
  const hasMap = hasGoogleMap();

  return (
    <View className="flex-1 bg-surface">
      {hasMap ? (
        <View style={{ height: height * MAP_OF_WINDOW }}>
          {data && route ? (
            <RouteMap
              routes={data.routes}
              selectedId={route.id}
              onSelect={setChosenId}
              stops={stops.map(({ key, name, position }) => ({ key, name, position }))}
            />
          ) : (
            <Skeleton className="flex-1" />
          )}
        </View>
      ) : null}
      <View className={hasMap ? 'absolute left-6' : 'px-screen'} style={{ top: top + 16 }}>
        <IconCircleButton
          tone={hasMap ? 'glass' : 'plain'}
          icon={BackIcon}
          label={t('common.back')}
          onPress={goBack}
        />
      </View>
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingTop: hasMap ? 16 : top + 32,
          paddingBottom: bottom + 24,
        }}
      >
        {data && route ? (
          <>
            <View className="px-screen">
              <SectionHeader
                title={t('route.options')}
                action={{ label: t('route.refresh'), onPress: () => void refetch() }}
              />
              <Text className="font-medium text-caption text-muted">
                {t('route.updated', { time: formatTime(data.computed_at) })}
              </Text>
            </View>
            <RouteCards
              routes={data.routes}
              hasTraffic={data.traffic_included}
              selectedId={route.id}
              onSelect={setChosenId}
            />
            <View className="gap-6 px-screen">
              {hasMap && route.traffic_segments.length > 0 ? <TrafficLegend /> : null}
              {hasMap ? null : (
                <Text className="font-medium text-caption text-muted">{t('route.noMap')}</Text>
              )}
              <View>
                <SectionHeader title={t('route.stops')} />
                <RouteTimeline route={route} departure={data.departure_time} stops={stops} />
              </View>
              <GoogleMapsCredit />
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
              <View className="gap-3">
                <PrimaryButton
                  icon={NavigationIcon}
                  label={t('route.google')}
                  onPress={() => void Linking.openURL(googleMapsUrl(stops, request.travelMode))}
                />
                {destination && isMotorised ? (
                  <PrimaryButton
                    variant="secondary"
                    icon={NavigationIcon}
                    label={t('route.waze')}
                    onPress={() => void Linking.openURL(wazeUrl(destination))}
                  />
                ) : null}
              </View>
            </View>
          </>
        ) : error && !isFetching ? (
          <ApiErrorState error={error} onRetry={refetch} />
        ) : (
          <View
            accessible
            accessibilityLabel={t('common.loading')}
            accessibilityState={{ busy: true }}
            className="gap-5 px-screen pt-4"
          >
            <Skeleton className="h-32 w-44 rounded-chip" />
            <Skeleton className="h-12 rounded-panel" />
            <Skeleton className="h-12 rounded-panel" />
          </View>
        )}
      </ScrollView>
    </View>
  );
}
