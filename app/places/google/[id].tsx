/**
 * @file [id].tsx
 * @description A place that was found through Google. Requested fresh every time and never
 *   stored.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module app/places/google/[id]
 */
import { useLocalSearchParams } from 'expo-router';
import { Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ApiErrorState } from '@/components/ApiErrorState';
import { GoogleMapsCredit } from '@/components/GoogleMapsCredit';
import { BackIcon, IconCircleButton, PinIcon, Skeleton, StatChip } from '@/components/ui';
import { PlaceActions, useGooglePlace } from '@/features/place';
import { formatDistance } from '@/lib/format';
import { distanceBetween } from '@/lib/geo';
import { useTranslation } from '@/lib/i18n';
import { useUserPosition } from '@/lib/location';
import { useGoBack } from '@/lib/useGoBack';

export default function GooglePlaceScreen() {
  const { id, session } = useLocalSearchParams<{ id: string; session?: string }>();
  const { t } = useTranslation();
  const { top, bottom } = useSafeAreaInsets();
  const goBack = useGoBack();
  const { position } = useUserPosition();
  const { data: place, error, refetch } = useGooglePlace(id, session);
  const distance = place && position ? formatDistance(distanceBetween(position, place), t) : null;
  const mapsUrl = place?.maps_url;

  return (
    <ScrollView
      contentContainerClassName="gap-6 px-screen"
      contentContainerStyle={{ paddingTop: top + 16, paddingBottom: bottom + 24 }}
    >
      <IconCircleButton tone="plain" icon={BackIcon} label={t('common.back')} onPress={goBack} />
      {place ? (
        <>
          <View className="gap-2">
            <Text accessibilityRole="header" className="font-title text-title text-ink">
              {place.name}
            </Text>
            {place.address ? (
              <Text className="font-body text-body text-muted">{place.address}</Text>
            ) : null}
            <GoogleMapsCredit />
          </View>
          {distance ? (
            <StatChip
              icon={PinIcon}
              text={distance}
              label={t('place.distanceLabel', { distance })}
            />
          ) : null}
          <PlaceActions
            stop={{
              name: place.name,
              position: { lat: place.lat, lng: place.lng },
              placeId: null,
              googlePlaceId: place.google_place_id,
            }}
          />
          {mapsUrl ? (
            <Pressable
              accessibilityRole="link"
              onPress={() => void Linking.openURL(mapsUrl)}
              className="min-h-touch items-center justify-center active:opacity-70"
            >
              <Text className="font-label text-label text-ink">{t('place.openInGoogleMaps')}</Text>
            </Pressable>
          ) : null}
        </>
      ) : error ? (
        <ApiErrorState error={error} onRetry={refetch} />
      ) : (
        <View
          accessible
          accessibilityLabel={t('common.loading')}
          accessibilityState={{ busy: true }}
          className="gap-4"
        >
          <Skeleton className="h-9 w-56 rounded-tile" />
          <Skeleton className="h-6 w-40 rounded-tile" />
        </View>
      )}
    </ScrollView>
  );
}
