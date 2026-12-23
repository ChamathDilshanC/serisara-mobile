/**
 * @file [id].tsx
 * @description A place that search found outside our own ones, with the credits for it.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module app/places/found/[id]
 */
import { useLocalSearchParams } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ApiErrorState } from '@/components/ApiErrorState';
import { MapCredit } from '@/components/MapCredit';
import { Backdrop, BackIcon, IconCircleButton, PinIcon, Skeleton, StatChip } from '@/components/ui';
import { PlaceActions, useFoundPlace } from '@/features/place';
import { WeatherCard } from '@/features/weather';
import { formatDistance } from '@/lib/format';
import { distanceBetween } from '@/lib/geo';
import { useTranslation } from '@/lib/i18n';
import { useUserPosition } from '@/lib/location';
import { useGoBack } from '@/lib/useGoBack';

export default function FoundPlaceScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useTranslation();
  const { top, bottom } = useSafeAreaInsets();
  const goBack = useGoBack();
  const { position } = useUserPosition();
  const { data: place, error, refetch } = useFoundPlace(id);
  const distance = place && position ? formatDistance(distanceBetween(position, place), t) : null;

  return (
    <View className="flex-1">
      <Backdrop />
      <ScrollView
        contentContainerClassName="gap-6 px-screen"
        contentContainerStyle={{ paddingTop: top + 16, paddingBottom: bottom + 24 }}
      >
        <IconCircleButton tone="plain" icon={BackIcon} label={t('common.back')} onPress={goBack} />
        {place ? (
          <>
            <View className="gap-2">
              <Text accessibilityRole="header" className="font-title text-title text-on-surface">
                {place.name}
              </Text>
              {place.address ? (
                <Text className="font-body text-body text-on-surface-variant">{place.address}</Text>
              ) : null}
              <MapCredit />
            </View>
            {distance ? (
              <StatChip
                icon={PinIcon}
                text={distance}
                label={t('place.distanceLabel', { distance })}
              />
            ) : null}
            <WeatherCard title={place.name} position={place} />
            <PlaceActions
              stop={{
                name: place.name,
                position: { lat: place.lat, lng: place.lng },
                placeId: null,
              }}
            />
          </>
        ) : error ? (
          <ApiErrorState error={error} onRetry={refetch} />
        ) : (
          <View accessible accessibilityLabel={t('common.loading')} aria-busy className="gap-4">
            <Skeleton className="h-9 w-56 rounded-tile" />
            <Skeleton className="h-6 w-40 rounded-tile" />
          </View>
        )}
      </ScrollView>
    </View>
  );
}
