/**
 * @file SavedPlaceList.tsx
 * @description The saved places of the user.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module features/favorites/SavedPlaceList
 */
import { useRouter } from 'expo-router';
import { useCallback } from 'react';
import { FlatList, View } from 'react-native';

import { EmptyState, HeartIcon, PlaceRow, Skeleton } from '@/components/ui';
import { useTranslation } from '@/lib/i18n';

import { useSavedPlaces } from './hooks';
import type { SavedPlace } from './savedPlaces';

const keyOf = (saved: SavedPlace) => saved.id;

export function SavedPlaceList() {
  const { t } = useTranslation();
  const router = useRouter();
  const { data } = useSavedPlaces();
  const open = useCallback((id: string) => router.push(`/places/${id}`), [router]);

  const renderItem = useCallback(
    ({ item: { id, place } }: { item: SavedPlace }) =>
      place ? (
        <PlaceRow
          id={id}
          name={place.name}
          details={place.district ?? ''}
          photoUrl={place.photos[0]?.url ?? null}
          rating={place.rating}
          ratingLabel={
            place.rating === null
              ? undefined
              : t('discover.rating', { value: place.rating.toFixed(1) })
          }
          onOpen={open}
        />
      ) : null,
    [open, t],
  );

  if (!data) {
    return (
      <View accessible accessibilityLabel={t('common.loading')} className="gap-3 px-screen">
        <Skeleton className="h-16 rounded-panel" />
        <Skeleton className="h-16 rounded-panel" />
      </View>
    );
  }
  return (
    <FlatList
      data={data}
      keyExtractor={keyOf}
      renderItem={renderItem}
      contentContainerClassName="grow px-screen pb-6"
      ListEmptyComponent={
        <View className="flex-1 justify-center">
          <EmptyState
            icon={HeartIcon}
            title={t('saved.empty.title')}
            text={t('saved.empty.text')}
            action={{ label: t('saved.empty.action'), onPress: () => router.navigate('/') }}
          />
        </View>
      }
    />
  );
}
