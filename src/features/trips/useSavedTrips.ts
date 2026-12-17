/**
 * @file useSavedTrips.ts
 * @description Saved trips for the screens. Everything is read from and written to the device;
 *   the sync does the rest.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module features/trips/useSavedTrips
 */
import { useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query';

import { googlePlaceQuery } from '@/features/place';
import { track } from '@/lib/analytics';
import { useLanguage, useTranslation } from '@/lib/i18n';
import { announceChange } from '@/lib/offline';
import { useSession } from '@/stores/session';
import { type NewStop, useTripDraft } from '@/stores/tripDraft';

import { deleteTrip, listTrips, type SavedTrip, saveTrip } from './savedTrips';

const keyOf = (userId: string) => ['me', 'stored', 'trips', userId];
const useUserId = () => useSession((state) => state.user?.id ?? '');

export function useSavedTrips() {
  const userId = useUserId();
  return useQuery({
    queryKey: keyOf(userId),
    queryFn: () => listTrips(userId),
    enabled: userId !== '',
  });
}

type Draft = Parameters<typeof saveTrip>[2];

export function useSaveTrip(onSaved: () => void) {
  const client = useQueryClient();
  const userId = useUserId();
  return useMutation({
    mutationFn: ({ id, ...draft }: Draft & { id: string | null }) => saveTrip(userId, id, draft),
    onSuccess: async (_result, { id, stops, travelMode }) => {
      if (!id) track('trip_saved', { stops: stops.length, travel_mode: travelMode });
      announceChange();
      await client.invalidateQueries({ queryKey: keyOf(userId) });
      onSaved();
    },
  });
}

export function useDeleteTrip(onDeleted: () => void) {
  const client = useQueryClient();
  const userId = useUserId();
  return useMutation({
    mutationFn: (id: string) => deleteTrip(userId, id),
    onSuccess: async (_result, id) => {
      const draft = useTripDraft.getState();
      if (draft.tripId === id) draft.unlink();
      announceChange();
      onDeleted();
      await client.invalidateQueries({ queryKey: keyOf(userId) });
    },
  });
}

/**
 * Names and positions of the stops. Those from Google are requested now and forgotten with the
 * screen.
 */
export function useTripStops(trip: SavedTrip | undefined) {
  const { t } = useTranslation();
  const language = useLanguage();
  const stops = trip?.stops ?? [];
  const ids = [
    ...new Set(stops.flatMap((stop) => (stop.position ? [] : (stop.googlePlaceId ?? [])))),
  ];
  const answers = useQueries({ queries: ids.map((id) => googlePlaceQuery(id, language)) });
  const places = new Map(
    answers.flatMap(({ data }) => (data ? [[data.google_place_id, data]] : [])),
  );

  const names = stops.map((stop) => {
    const google = places.get(stop.googlePlaceId ?? '');
    return stop.label ?? stop.placeName ?? google?.name ?? t('trips.googleStop');
  });
  const complete = stops.flatMap((stop): NewStop[] => {
    const google = places.get(stop.googlePlaceId ?? '');
    const position = stop.position ?? (google ? { lat: google.lat, lng: google.lng } : null);
    if (!position) return [];
    return [
      {
        name: stop.placeName ?? google?.name ?? stop.label ?? t('trips.googleStop'),
        label: stop.label,
        position,
        placeId: stop.placeId,
        googlePlaceId: stop.googlePlaceId,
        dwellMinutes: stop.dwellMinutes,
      },
    ];
  });
  return {
    names,
    /** Null until every position is known. */
    stops: complete.length === stops.length ? complete : null,
    hasGoogleNames: places.size > 0,
    isLoading: answers.some(({ isPending }) => isPending),
    retry: () => answers.forEach(({ isError, refetch }) => isError && void refetch()),
  };
}
