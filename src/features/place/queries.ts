/**
 * @file queries.ts
 * @description Queries for one place, our own or one from Google.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module features/place/queries
 */
import { useQuery } from '@tanstack/react-query';

import { api, unwrap, type Schemas } from '@/lib/api';
import { useLanguage } from '@/lib/i18n';

export type Place = Schemas['CuratedPlaceDetails'];

/** One of our own places with photos and tips. */
export function usePlace(id: string) {
  return useQuery({
    queryKey: ['places', 'details', id],
    queryFn: ({ signal }) =>
      unwrap(
        api.GET('/v1/discover/places/{place_id}', { params: { path: { place_id: id } }, signal }),
      ),
  });
}

/**
 * A place from Google. Forgotten as soon as no screen shows it, because Google does not allow
 * its content to be kept.
 *
 * @param sessionToken - Of the search that led here. Google bills both together then.
 */
export function useGooglePlace(id: string, sessionToken?: string) {
  const language = useLanguage();
  return useQuery({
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
