/**
 * @file useSuggestions.ts
 * @description Our own places and those of the map provider that fit what the user types.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-21
 * @module features/search/useSuggestions
 */
import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { api, unwrap, type Schemas } from '@/lib/api';
import type { Position } from '@/lib/geo';
import { useLanguage } from '@/lib/i18n';
import { useDebounced } from '@/lib/useDebounced';
import { useSession } from '@/stores/session';

export type Suggestion = Schemas['Suggestion'];

/** Waiting saves requests that would be outdated with the next letter. */
const DEBOUNCE_MS = 500;
export const MIN_QUERY_LENGTH = 3;

/** Places for a text, near a position. Nothing is requested for guests. */
export function useSuggestions(text: string, near: Position | null) {
  const language = useLanguage();
  const typed = text.trim();
  const query = useDebounced(typed, DEBOUNCE_MS);
  // The API refuses guests, because every request counts towards a daily limit.
  const status = useSession((state) => state.status);

  const { data, error, refetch, isLoading, isPlaceholderData } = useQuery({
    queryKey: ['suggestions', query, language],
    queryFn: ({ signal }) =>
      unwrap(
        api.GET('/v1/places/autocomplete', {
          params: { query: { q: query, ...near, language } },
          signal,
        }),
      ),
    enabled: query.length >= MIN_QUERY_LENGTH && status === 'member',
    placeholderData: keepPreviousData,
  });

  return {
    ownPlaces: data?.own_places,
    suggestions: data?.suggestions,
    error,
    refetch,
    /** True until the answer belongs to what is typed now. */
    isWaiting: status === 'member' && (typed !== query || isLoading || isPlaceholderData),
    isForbidden: status === 'guest',
  };
}
