/**
 * @file queries.ts
 * @description Queries for one place, our own or one from Google.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module features/place/queries
 */
import { queryOptions, useQuery } from '@tanstack/react-query';

import { api, ApiError, type Schemas, unwrap } from '@/lib/api';
import { type Language, useLanguage } from '@/lib/i18n';
import { findStoredPlace } from '@/lib/offline';

export type Place = Schemas['CuratedPlaceDetails'];

/** One of our own places with photos and tips. Without a connection, the copy on the device. */
export function usePlace(id: string) {
  return useQuery({
    queryKey: ['places', 'details', id],
    queryFn: async ({ signal }) => {
      try {
        return await unwrap(
          api.GET('/v1/discover/places/{place_id}', { params: { path: { place_id: id } }, signal }),
        );
      } catch (error) {
        const copy =
          error instanceof ApiError && error.isPassing ? await findStoredPlace(id) : null;
        if (copy) return copy;
        throw error;
      }
    },
    refetchOnReconnect: 'always',
  });
}

/**
 * A place from Google. Forgotten as soon as no screen shows it, because Google does not allow
 * its content to be kept.
 *
 * @param sessionToken - Of the search that led here. Google bills both together then.
 */
export function googlePlaceQuery(id: string, language: Language, sessionToken?: string) {
  return queryOptions({
    queryKey: ['google-place', id, language],
    queryFn: ({ signal }) =>
      unwrap(
        api.GET('/v1/places/{google_place_id}', {
          params: {
            path: { google_place_id: id },
            query: { language, session_token: sessionToken },
          },
          signal,
        }),
      ),
    gcTime: 0,
  });
}

/** See googlePlaceQuery. */
export function useGooglePlace(id: string, sessionToken?: string) {
  return useQuery(googlePlaceQuery(id, useLanguage(), sessionToken));
}
