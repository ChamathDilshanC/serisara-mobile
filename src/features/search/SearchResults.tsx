/**
 * @file SearchResults.tsx
 * @description Our own places, filtered and matched by name, followed by suggestions from Google.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module features/search/SearchResults
 */
import { useCallback, useMemo } from 'react';
import { FlatList, View } from 'react-native';

import { ApiErrorState } from '@/components/ApiErrorState';
import { EmptyState, PlaceRow, SearchIcon, SectionHeader, Skeleton } from '@/components/ui';
import { type NearbyPlace, useNearbyPlaces } from '@/features/discover';
import { formatDistance } from '@/lib/format';
import type { Position } from '@/lib/geo';
import { useTranslation } from '@/lib/i18n';
import { useFilters } from '@/stores/filters';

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
  /** @param sessionToken - Pass it on to the request for the details of the place. */
  onOpenSuggestion: (googlePlaceId: string, sessionToken: string) => void;
}

const keyOf = (place: NearbyPlace) => place.id;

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
  const places = useNearbyPlaces(center, 'popular', { category, radiusM: distance * 1000 });
  const suggestions = useSuggestions(text, center);
  const { session, endSession } = suggestions;
  const query = text.trim();
  const isSearching = query.length >= MIN_QUERY_LENGTH;

  const matches = useMemo(() => {
    const wanted = query.toLowerCase();
    return (places.data ?? []).filter(
      (place) => !isSearching || place.name.toLowerCase().includes(wanted),
    );
  }, [isSearching, places.data, query]);

  const openPlace = useCallback(
    (id: string) => {
      const place = places.data?.find((candidate) => candidate.id === id);
      if (place) addRecent({ type: 'place', id, name: place.name });
      onOpenPlace(id);
    },
    [addRecent, onOpenPlace, places.data],
  );

  const openSuggestion = ({ google_place_id }: Suggestion) => {
    // The suggestion itself belongs to Google, so only the user's own words are remembered.
    addRecent({ type: 'query', text: query });
    onOpenSuggestion(google_place_id, session);
    endSession();
  };

  const openRecent = (recent: Recent) => {
    if (recent.type === 'place') onOpenPlace(recent.id);
    else onChangeText(recent.text);
  };

  const renderItem = useCallback(
    ({ item }: { item: NearbyPlace }) => (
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

  const isLoading = places.isPending || (isSearching && suggestions.isLoading);
  const found = isSearching ? (suggestions.data ?? []) : [];
  const isEmpty =
    !isLoading &&
    !places.error &&
    !(isSearching && suggestions.error) &&
    matches.length === 0 &&
    found.length === 0;

  return (
    <FlatList
      data={matches}
      keyExtractor={keyOf}
      renderItem={renderItem}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      contentContainerClassName="px-screen pb-10"
      ListHeaderComponent={
        <>
          {query === '' ? <RecentSearches onSelect={openRecent} /> : null}
          {matches.length > 0 ? (
            <SectionHeader title={t(isSearching ? 'search.ours' : 'search.allPlaces')} />
          ) : null}
          {places.error && !places.data ? (
            <ApiErrorState error={places.error} onRetry={places.refetch} />
          ) : null}
          {places.isPending ? (
            <View
              accessible
              accessibilityLabel={t('common.loading')}
              accessibilityState={{ busy: true }}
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
              isForbidden={suggestions.isForbidden}
              error={suggestions.error}
              onRetry={suggestions.refetch}
              onSelect={openSuggestion}
            />
          ) : null}
          {isEmpty ? (
            <EmptyState
              icon={SearchIcon}
              title={t('search.nothing.title')}
              text={t(isSearching ? 'search.nothing.text' : 'search.nothingFiltered.text')}
            />
          ) : null}
        </>
      }
    />
  );
}
