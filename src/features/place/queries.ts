/**
 * @file queries.ts
 * @description Queries for one place, our own or one that search found elsewhere.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module features/place/queries
 */
import { queryOptions, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';

import { api, ApiError, type Schemas, unwrap } from '@/lib/api';
import { type Language, useLanguage } from '@/lib/i18n';
import { findStoredPlace } from '@/lib/offline';

export type Place = Schemas['CuratedPlaceDetails'];

/**
 * One of our own places with photos and tips. Without a connection, the copy on the device.
 *
 * @param isEnabled - False until the place is needed, for example until a card is opened.
 */
export function usePlace(id: string, isEnabled = true) {
  return useQuery({
    queryKey: ['places', 'details', id],
    enabled: isEnabled,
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

type FoundPlace = Schemas['PlaceDetails'];

/** A place that search found outside our own ones. */
function foundPlaceQuery(id: string, language: Language) {
  return queryOptions({
    queryKey: ['found-place', id, language],
    queryFn: ({ signal }): Promise<FoundPlace> =>
      unwrap(
        api.GET('/v1/places/{provider_place_id}', {
          params: { path: { provider_place_id: id }, query: { language } },
          signal,
        }),
      ),
    // Names and positions hardly change, and every request counts towards the daily limit.
    staleTime: Infinity,
  });
}

export function useFoundPlace(id: string) {
  return useQuery(foundPlaceQuery(id, useLanguage()));
}

/** Keeps a place that is already known, so that its screen needs no request of its own. */
export function useRememberPlace() {
  const client = useQueryClient();
  const language = useLanguage();
  return useCallback(
    (place: FoundPlace) =>
      client.setQueryData(foundPlaceQuery(place.provider_place_id, language).queryKey, place),
    [client, language],
  );
}

/** The same for a chosen suggestion. */
export function useRememberSuggestion() {
  const remember = useRememberPlace();
  return ({ main_text: name, secondary_text: address, ...place }: Schemas['Suggestion']) =>
    remember({ ...place, name, address });
}
