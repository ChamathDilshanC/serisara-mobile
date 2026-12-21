/**
 * @file SearchResults.tsx
 * @description Our own places, filtered and matched by name, followed by those of the map
 *   provider.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-21
 * @module features/search/SearchResults
 */
import { useCallback, useMemo } from 'react';
import { FlatList, View } from 'react-native';

import { ApiErrorState } from '@/components/ApiErrorState';
import { EmptyState, PlaceRow, SearchIcon, SectionHeader, Skeleton } from '@/components/ui';
import { type NearbyPlace, useNearbyPlaces } from '@/features/discover';
import { useRememberSuggestion } from '@/features/place';
import { formatDistance } from '@/lib/format';
import { distanceBetween, type Position } from '@/lib/geo';
import { useTranslation } from '@/lib/i18n';
import { DISTANCES, useFilters } from '@/stores/filters';

import { type Recent, useRecents } from './recents';
import { RecentSearches } from './RecentSearches';
import { SuggestionList } from './SuggestionList';
import { MIN_QUERY_LENGTH, type Suggestion, useSuggestions } from './useSuggestions';

interface SearchResultsProps {
  text: string;
  onChangeText: (text: string) => void;
  /** Where to search. */
  center: Position | null;
  /** False if `center` is only a stand-in. No distances are shown then. */
  isUserPosition: boolean;
  onOpenPlace: (id: string) => void;
  onOpenSuggestion: (providerPlaceId: string) => void;
}

type OwnPlace = Pick<
  NearbyPlace,
  'id' | 'name' | 'district' | 'distance_m' | 'photo_url' | 'rating'
>;

/** Not a limit for places that are searched by name. */
const LARGEST_DISTANCE = DISTANCES.at(-1);
/** The map provider knows few names in these scripts, but most of them in English. */
const SINHALA_OR_TAMIL = /[\u0b80-\u0bff\u0d80-\u0dff]/;

const keyOf = (place: OwnPlace) => place.id;

export function SearchResults({
  text,
  onChangeText,
  center,
  isUserPosition,
  onOpenPlace,
  onOpenSuggestion,
}: SearchResultsProps) {
  const { t } = useTranslation();
  const { category, distance } = useFilters();
  const addRecent = useRecents((state) => state.add);
  const remember = useRememberSuggestion();
  const places = useNearbyPlaces(center, 'popular', { category, radiusM: distance * 1000 });
  const { ownPlaces, suggestions, error, refetch, isWaiting, isForbidden } = useSuggestions(
    text,
    center,
  );
  const query = text.trim();
  const isSearching = query.length >= MIN_QUERY_LENGTH;

  const own = useMemo((): OwnPlace[] => {
    const all = places.data ?? [];
    if (!isSearching) return all;
    const wanted = query.toLowerCase();
    const nearby = all.filter((place) => place.name.toLowerCase().includes(wanted));
    // The API also knows places further away, and their names in Sinhala and Tamil.
    const others = (ownPlaces ?? [])
      .filter((place) => !nearby.some(({ id }) => id === place.id))
      .map((place) => ({
        ...place,
        distance_m: center ? Math.round(distanceBetween(center, place)) : 0,
        photo_url: null,
        rating: null,
      }))
      .filter((place) => !category || place.category === category)
      .filter((place) => distance === LARGEST_DISTANCE || place.distance_m <= distance * 1000);
    return [...nearby, ...others];
  }, [category, center, distance, isSearching, ownPlaces, places.data, query]);

  const openPlace = useCallback(
    (id: string) => {
      const place = own.find((candidate) => candidate.id === id);
      if (place) addRecent({ type: 'place', id, name: place.name });
      onOpenPlace(id);
    },
    [addRecent, onOpenPlace, own],
  );

  const openSuggestion = (suggestion: Suggestion) => {
    addRecent({ type: 'query', text: query });
    remember(suggestion);
    onOpenSuggestion(suggestion.provider_place_id);
  };

  const openRecent = (recent: Recent) => {
    if (recent.type === 'place') onOpenPlace(recent.id);
    else onChangeText(recent.text);
  };

  const renderItem = useCallback(
    ({ item }: { item: OwnPlace }) => (
      <PlaceRow
        id={item.id}
        name={item.name}
        details={[item.district, isUserPosition ? formatDistance(item.distance_m, t) : null]
          .filter(Boolean)
          .join(' · ')}
        photoUrl={item.photo_url}
        rating={item.rating}
        ratingLabel={
          item.rating === null ? undefined : t('discover.rating', { value: item.rating.toFixed(1) })
        }
        onOpen={openPlace}
      />
    ),
    [isUserPosition, openPlace, t],
  );

  const found = isSearching ? (suggestions ?? []) : [];
  const hasFailed = places.error !== null || (isSearching && error !== null);
  const isLoading = places.isPending || (isSearching && isWaiting);
  const isEmpty = !isLoading && !hasFailed && own.length === 0 && found.length === 0;
  const searchHint = SINHALA_OR_TAMIL.test(query)
    ? 'search.nothing.tryEnglish'
    : 'search.nothing.text';

  return (
    <FlatList
      data={own}
      keyExtractor={keyOf}
      renderItem={renderItem}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      contentContainerClassName="px-screen pb-10"
      ListHeaderComponent={
        <>
          {query === '' ? <RecentSearches onSelect={openRecent} /> : null}
          {own.length > 0 ? (
            <SectionHeader title={t(isSearching ? 'search.ours' : 'search.allPlaces')} />
          ) : null}
          {places.error && !places.data ? (
            <ApiErrorState error={places.error} onRetry={places.refetch} />
          ) : null}
          {places.isPending ? (
            <View
              accessible
              accessibilityLabel={t('common.loading')}
              aria-busy
              className="gap-4 pt-4"
            >
              <Skeleton className="h-16 rounded-panel" />
              <Skeleton className="h-16 rounded-panel" />
              <Skeleton className="h-16 rounded-panel" />
            </View>
          ) : null}
        </>
      }
      ListFooterComponent={
        <>
          {isSearching ? (
            <SuggestionList
              suggestions={found}
              isForbidden={isForbidden}
              error={error}
              onRetry={refetch}
              onSelect={openSuggestion}
            />
          ) : null}
          {isEmpty ? (
            <EmptyState
              icon={SearchIcon}
              title={t('search.nothing.title')}
              text={t(isSearching ? searchHint : 'search.nothingFiltered.text')}
            />
          ) : null}
        </>
      }
    />
  );
}
