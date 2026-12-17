/**
 * @file PlaceCarousel.tsx
 * @description Horizontal list of place cards that stops at each card.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module features/discover/PlaceCarousel
 */
import { useCallback } from 'react';
import { FlatList, useWindowDimensions, View } from 'react-native';

import { ApiErrorState } from '@/components/ApiErrorState';
import { EmptyState, PhotoIcon, PlaceCard, Skeleton } from '@/components/ui';
import { useFavorites, useToggleFavorite } from '@/features/favorites';
import type { Position } from '@/lib/geo';
import { useTranslation } from '@/lib/i18n';
import { SCREEN_MARGIN } from '@/theme/tokens';

import { type DiscoverFilter, type NearbyPlace, useNearbyPlaces } from './queries';

interface PlaceCarouselProps {
  position: Position | null;
  filter: DiscoverFilter;
  onOpen: (placeId: string) => void;
}

const GAP = 20;
/** Proportions of the reference design. */
const WIDTH_OF_WINDOW = 0.63;
const HEIGHT_OF_WIDTH = 1.5;
const MAX_CARD_WIDTH = 320;

const keyOf = (place: NearbyPlace) => place.id;

export function PlaceCarousel({ position, filter, onOpen }: PlaceCarouselProps) {
  const { t } = useTranslation();
  const window = useWindowDimensions();
  const favorites = useFavorites();
  const toggleFavorite = useToggleFavorite();
  const { data, error, refetch } = useNearbyPlaces(position, filter);

  const width = Math.min(Math.round(window.width * WIDTH_OF_WINDOW), MAX_CARD_WIDTH);
  const height = Math.round(width * HEIGHT_OF_WIDTH);

  const renderItem = useCallback(
    ({ item }: { item: NearbyPlace }) => (
      <PlaceCard
        id={item.id}
        name={item.name}
        district={item.district}
        photoUrl={item.photo_url}
        rating={item.rating}
        ratingLabel={
          item.rating === null ? undefined : t('discover.rating', { value: item.rating.toFixed(1) })
        }
        width={width}
        height={height}
        isSaved={favorites.has(item.id)}
        saveLabel={t('discover.save', { name: item.name })}
        onOpen={onOpen}
        onToggleSaved={toggleFavorite}
      />
    ),
    [favorites, height, onOpen, t, toggleFavorite, width],
  );

  if (data === undefined && error) return <ApiErrorState error={error} onRetry={refetch} />;
  if (data === undefined) {
    return (
      <View
        accessible
        accessibilityLabel={t('common.loading')}
        accessibilityState={{ busy: true }}
        className="flex-row overflow-hidden pb-8 pl-screen pt-2"
        style={{ gap: GAP }}
      >
        <Skeleton className="rounded-card" style={{ width, height }} />
        <Skeleton className="rounded-card" style={{ width, height }} />
      </View>
    );
  }
  if (data.length === 0) {
    return (
      <EmptyState
        icon={PhotoIcon}
        title={t('discover.empty.title')}
        text={t('discover.empty.text')}
      />
    );
  }
  return (
    <FlatList
      // Another filter starts at its first card again.
      key={filter}
      horizontal
      data={data}
      keyExtractor={keyOf}
      renderItem={renderItem}
      getItemLayout={(_, index) => ({
        length: width + GAP,
        offset: SCREEN_MARGIN + (width + GAP) * index,
        index,
      })}
      initialNumToRender={3}
      windowSize={5}
      snapToInterval={width + GAP}
      decelerationRate="fast"
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: GAP }}
      // The space below is for the shadow of the cards.
      contentContainerClassName="px-screen pb-8 pt-2"
    />
  );
}
