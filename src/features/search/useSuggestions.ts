/**
 * @file useSuggestions.ts
 * @description Suggestions from Google while the user types.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module features/search/useSuggestions
 */
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { randomUUID } from 'expo-crypto';
import { useCallback, useState } from 'react';

import { api, unwrap, type Schemas } from '@/lib/api';
import type { Position } from '@/lib/geo';
import { useLanguage } from '@/lib/i18n';
import { useDebounced } from '@/lib/useDebounced';
import { useSession } from '@/stores/session';

export type Suggestion = Schemas['Suggestion'];

/** Waiting saves requests that would be outdated with the next letter. */
const DEBOUNCE_MS = 300;
export const MIN_QUERY_LENGTH = 2;

/**
 * Suggestions for a text, near a position.
 *
 * All requests of one search share a session token, and so does the request for the details of
 * the chosen place. Google then bills them together. After a choice the next search needs a new
 * token: call `endSession`.
 */
export function useSuggestions(text: string, near: Position | null) {
  const language = useLanguage();
  const [session, setSession] = useState(randomUUID);
  const query = useDebounced(text.trim(), DEBOUNCE_MS);
  const isLongEnough = query.length >= MIN_QUERY_LENGTH;
  // The API refuses guests, because every request costs money.
  const status = useSession((state) => state.status);

  const result = useQuery({
    queryKey: ['suggestions', query, language],
    queryFn: async ({ signal }) => {
      const { suggestions } = await unwrap(
        api.GET('/v1/places/autocomplete', {
          params: { query: { q: query, ...near, session_token: session, language } },
          signal,
        }),
      );
      return suggestions;
    },
    enabled: isLongEnough && status === 'member',
    placeholderData: keepPreviousData,
    // Content from Google: forgotten as soon as it is not shown.
    gcTime: 0,
  });

  const endSession = useCallback(() => setSession(randomUUID()), []);
  return {
    ...result,
    data: isLongEnough ? result.data : undefined,
    isForbidden: status === 'guest',
    session,
    endSession,
  };
}
