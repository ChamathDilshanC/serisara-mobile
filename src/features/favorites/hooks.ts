/**
 * @file hooks.ts
 * @description Saved places for the screens. Read from and written to the device, so a tap shows
 *   at once, also without a connection.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module features/favorites/hooks
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useCallback, useMemo } from 'react';

import { announceChange } from '@/lib/offline';
import { useSession } from '@/stores/session';

import { listSavedPlaces, togglePlace } from './savedPlaces';

const keyOf = (userId: string) => ['me', 'stored', 'favorites', userId];

export function useSavedPlaces() {
  const userId = useSession((state) => state.user?.id ?? '');
  return useQuery({
    queryKey: keyOf(userId),
    queryFn: () => listSavedPlaces(userId),
    enabled: userId !== '',
  });
}

/** The IDs of all saved places. Empty for guests and while they load. */
export function useFavorites(): ReadonlySet<string> {
  const { data } = useSavedPlaces();
  return useMemo(() => new Set(data?.map(({ id }) => id)), [data]);
}

/** Returns a stable function that saves a place or removes it. Guests are asked to sign in. */
export function useToggleFavorite() {
  const client = useQueryClient();
  const router = useRouter();
  const userId = useSession((state) => state.user?.id ?? '');
  const { mutate } = useMutation({
    mutationFn: (placeId: string) => togglePlace(userId, placeId),
    onSuccess: () => {
      announceChange();
      return client.invalidateQueries({ queryKey: keyOf(userId) });
    },
  });
  return useCallback(
    (placeId: string) => {
      if (userId) mutate(placeId);
      else router.push('/sign-in');
    },
    [mutate, router, userId],
  );
}
