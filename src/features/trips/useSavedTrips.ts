/**
 * @file useSavedTrips.ts
 * @description Saved trips for the screens. Everything is read from and written to the device;
 *   the sync does the rest.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-21
 * @module features/trips/useSavedTrips
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { track } from '@/lib/analytics';
import { announceChange } from '@/lib/offline';
import { useSession } from '@/stores/session';
import { useTripDraft } from '@/stores/tripDraft';

import { deleteTrip, listTrips, saveTrip } from './savedTrips';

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
