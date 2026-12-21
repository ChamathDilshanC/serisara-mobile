/**
 * @file [id].tsx
 * @description Details of one of our own places.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-21
 * @module app/places/[id]
 */
import { useLocalSearchParams } from 'expo-router';
import { ScrollView, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ApiErrorState } from '@/components/ApiErrorState';
import { BackIcon, BookmarkIcon, IconCircleButton, Skeleton } from '@/components/ui';
import { useFavorites, useToggleFavorite } from '@/features/favorites';
import { PlaceActions, PlaceHero, PlaceTabs, usePlace } from '@/features/place';
import { WeatherCard } from '@/features/weather';
import { useTranslation } from '@/lib/i18n';
import { useUserPosition } from '@/lib/location';
import { useGoBack } from '@/lib/useGoBack';

const HERO_OF_WINDOW = 0.5;

export default function PlaceScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useTranslation();
  const { top, bottom } = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const goBack = useGoBack();
  const { position } = useUserPosition();
  const isSaved = useFavorites().has(id);
  const toggleFavorite = useToggleFavorite();
  const { data: place, error, refetch } = usePlace(id);

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingTop: top + 16, paddingBottom: bottom + 24 }}
    >
      {/* First, so that a screen reader starts with the way back. */}
      <View
        className="absolute inset-x-0 z-10 flex-row justify-between px-11"
        style={{ top: top + 34 }}
        pointerEvents="box-none"
      >
        <IconCircleButton icon={BackIcon} label={t('common.back')} onPress={goBack} />
        {place ? (
          <IconCircleButton
            icon={BookmarkIcon}
            label={t('discover.save', { name: place.name })}
            isOn={isSaved}
            onPress={() => toggleFavorite(id)}
          />
        ) : null}
      </View>
      {place ? (
        <View className="gap-8">
          <PlaceHero place={place} from={position} />
          <View className="px-screen">
            <WeatherCard title={place.name} position={place} />
          </View>
          <View className="px-screen">
            <PlaceTabs place={place} />
          </View>
          <View className="px-screen">
            <PlaceActions
              stop={{
                name: place.name,
                position: { lat: place.lat, lng: place.lng },
                placeId: place.id,
                dwellMinutes: place.visit_minutes ?? undefined,
              }}
            />
          </View>
        </View>
      ) : error ? (
        <View className="pt-20">
          <ApiErrorState error={error} onRetry={refetch} />
        </View>
      ) : (
        <View
          accessible
          accessibilityLabel={t('common.loading')}
          aria-busy
          className="gap-6 px-screen"
        >
          <Skeleton className="rounded-card" style={{ height: height * HERO_OF_WINDOW }} />
          <Skeleton className="h-8 w-40 rounded-tile" />
          <Skeleton className="h-24 rounded-panel" />
        </View>
      )}
    </ScrollView>
  );
}
