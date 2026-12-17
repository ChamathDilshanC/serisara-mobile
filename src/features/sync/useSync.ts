/**
 * @file useSync.ts
 * @description Keeps the device and the servers in step while somebody is signed in: first what
 *   the user changed, then what changed elsewhere.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module features/sync/useSync
 */
import { onlineManager, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { AppState } from 'react-native';

import { favoriteHandler, pullSavedPlaces } from '@/features/favorites';
import { pullTrips, tripHandlers } from '@/features/trips';
import { pushOutbox, watchOutbox } from '@/lib/offline';
import { useSession } from '@/stores/session';

const HANDLERS = { ...tripHandlers, favorite: favoriteHandler };
/** For servers that are busy although there is a connection. */
const RETRY_MS = 60_000;

/** Use it once, at the top of the app. */
export function useSync() {
  const client = useQueryClient();
  const userId = useSession((state) => state.user?.id);

  useEffect(() => {
    if (!userId) return;
    let isStopped = false;
    let isRunning = false;
    let isRequested = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const syncOnce = async () => {
      let isDone = false;
      try {
        isDone = await pushOutbox(userId, HANDLERS);
        if (isDone) {
          await pullTrips(userId);
          await pullSavedPlaces(userId);
        }
      } catch {
        // Nothing is lost: the device keeps its state, and the next run starts again.
        isDone = false;
      }
      await client.invalidateQueries({ queryKey: ['me', 'stored'] });
      return isDone;
    };

    const run = async () => {
      isRequested = true;
      if (isRunning) return;
      isRunning = true;
      clearTimeout(timer);
      let isDone = true;
      while (isRequested && !isStopped && onlineManager.isOnline()) {
        isRequested = false;
        isDone = await syncOnce();
      }
      isRunning = false;
      if (!isDone && !isStopped) timer = setTimeout(() => void run(), RETRY_MS);
    };

    void run();
    const stops = [
      watchOutbox(() => void run()),
      onlineManager.subscribe((isOnline) => {
        if (isOnline) void run();
      }),
    ];
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void run();
    });
    return () => {
      isStopped = true;
      clearTimeout(timer);
      stops.forEach((stop) => stop());
      subscription.remove();
    };
  }, [client, userId]);
}
