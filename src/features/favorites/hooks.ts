/**
 * @file hooks.ts
 * @description Favourites of the user. A tap shows at once and is taken back if it cannot be
 *   stored.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module features/favorites/hooks
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useMemo } from 'react';

import { listFavorites, setFavorite } from './repository';

const KEY = ['favorites'];

/** The IDs of all saved places. Empty while they load. */
export function useFavorites(): ReadonlySet<string> {
  const { data } = useQuery({ queryKey: KEY, queryFn: listFavorites });
  return useMemo(() => new Set(data), [data]);
}

/** Returns a stable function that saves a place, or removes it if it is saved. */
export function useToggleFavorite() {
  const client = useQueryClient();
  const { mutate } = useMutation({
    mutationKey: KEY,
    // One after the other, so that two quick taps cannot overtake each other.
    scope: { id: 'favorites' },
    mutationFn: ({ placeId, isSaved }: { placeId: string; isSaved: boolean }) =>
      setFavorite(placeId, isSaved),
    onError: (_error, { placeId, isSaved }) => show(client, placeId, !isSaved),
    onSettled: () => {
      // With more taps waiting, the stored list would undo what they already show.
      if (client.isMutating({ mutationKey: KEY }) > 1) return;
      return client.invalidateQueries({ queryKey: KEY });
    },
  });
  return useCallback(
    (placeId: string) => {
      const isSaved = !(client.getQueryData<string[]>(KEY) ?? []).includes(placeId);
      // An answer that is still on its way would overwrite the change.
      void client.cancelQueries({ queryKey: KEY });
      show(client, placeId, isSaved);
      mutate({ placeId, isSaved });
    },
    [client, mutate],
  );
}

function show(client: ReturnType<typeof useQueryClient>, placeId: string, isSaved: boolean) {
  client.setQueryData<string[]>(KEY, (ids = []) => {
    const others = ids.filter((id) => id !== placeId);
    return isSaved ? [...others, placeId] : others;
  });
}
