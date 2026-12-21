/**
 * @file useExplore.ts
 * @description Places around an area from the API, or the last ones without a connection.
 * @author ChamathDilshanC
 * @created 2026-12-21
 * @lastModified 2026-12-21
 * @module features/explore/useExplore
 */
import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';

import { api, ApiError, type Schemas, unwrap } from '@/lib/api';
import type { Position } from '@/lib/geo';
import { useLanguage } from '@/lib/i18n';
import { reportError } from '@/lib/monitoring';
import { useIsOnline } from '@/lib/network';
import { type LastExplore, readLastExplore, saveLastExplore } from '@/lib/offline';
import { useDebounced } from '@/lib/useDebounced';
import { useSession } from '@/stores/session';

export interface Search {
  areaName: string | null;
  position: Position;
  radius: Schemas['ExploreRadius'];
  category: Schemas['ExploreCategory'] | null;
}

/** Every search counts towards a daily limit, so quick taps through the choices count once. */
const DEBOUNCE_MS = 400;
const FRESH_MS = 10 * 60_000;
/** "Now" of an older forecast would be wrong. */
const WEATHER_USABLE_MS = 3 * 3_600_000;

const useUserId = () => useSession((state) => state.user?.id ?? '');

/**
 * Places around an area.
 *
 * @param search - Null while there is no area.
 */
export function useExplore(search: Search | null) {
  const isOnline = useIsOnline();
  const language = useLanguage();
  const status = useSession((state) => state.status);
  const userId = useUserId();
  const wanted = JSON.stringify(search);
  const settled = useDebounced(wanted, DEBOUNCE_MS);
  const query = JSON.parse(settled) as Search | null;

  const live = useQuery({
    // Guests get another answer, and the area can be where somebody lives.
    queryKey: ['me', 'explore', userId, language, query],
    queryFn: ({ signal }) => {
      if (!query) throw new Error('There is no area.');
      const { position, radius, category } = query;
      return unwrap(
        api.GET('/v1/explore', {
          params: {
            query: { ...position, radius_km: radius, category: category ?? undefined, language },
          },
          signal,
        }),
      );
    },
    enabled: isOnline && query !== null && status !== 'loading',
    staleTime: FRESH_MS,
  });
  const hasNoAnswer = live.error instanceof ApiError && live.error.isPassing && !live.data;

  const { data: last, isPending: isReading } = useQuery({
    queryKey: ['me', 'last-explore', userId],
    queryFn: () => readLastExplore(userId),
    enabled: status !== 'loading' && (!isOnline || hasNoAnswer),
    staleTime: 0,
    gcTime: 0,
  });
  const isOffline = !isOnline || hasNoAnswer;

  return {
    /** The answer to `search`. */
    answer: !isOffline && wanted === settled ? live.data : undefined,
    answeredAt: live.dataUpdatedAt,
    /** The answer to an earlier search, only if there is no connection. */
    last: isOffline ? (last ?? null) : null,
    isOffline,
    isLoading: isOffline ? isReading : wanted !== settled || live.isPending,
    error: live.error,
    refetch: live.refetch,
  };
}

/** True if the forecast of a stored answer can still be shown as "now". */
export const isWeatherUsable = ({ savedAt }: LastExplore) =>
  Date.now() - savedAt < WEATHER_USABLE_MS;

/** Keeps what is on the screen for the time without a connection. */
export function useKeepLast(last: LastExplore | null) {
  const userId = useUserId();
  const status = useSession((state) => state.status);
  const content = last && status !== 'loading' ? JSON.stringify(last) : null;
  useEffect(() => {
    if (!content) return;
    // The screen works without the copy.
    saveLastExplore(userId, JSON.parse(content) as LastExplore).catch(reportError);
  }, [content, userId]);
}
