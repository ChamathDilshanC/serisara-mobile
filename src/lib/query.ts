/**
 * @file query.ts
 * @description TanStack Query settings. The cache lives in memory only, because it can hold
 *   Google content, which must not be stored.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module lib/query
 */
import {
  focusManager,
  MutationCache,
  onlineManager,
  QueryCache,
  QueryClient,
} from '@tanstack/react-query';
import { AppState, Platform } from 'react-native';

import { ApiError } from './api';
import { reportFailure } from './monitoring';

const MAX_RETRIES = 2;

/**
 * Retries only what can pass by itself. A rate limit is never retried automatically: the screen
 * tells the user how long to wait.
 */
function shouldRetry(failures: number, error: Error) {
  // Without a connection a retry only delays the answer.
  if (!onlineManager.isOnline()) return false;
  return failures < MAX_RETRIES && error instanceof ApiError && error.isPassing;
}

/** Waits 1 to 2 and 2 to 4 seconds. The random part keeps clients from retrying together. */
function retryDelay(attempt: number) {
  const base = 1000 * 2 ** attempt;
  return base + Math.random() * base;
}

export function createQueryClient() {
  return new QueryClient({
    queryCache: new QueryCache({ onError: reportFailure }),
    mutationCache: new MutationCache({ onError: reportFailure }),
    defaultOptions: {
      // "always": without a connection a query has to run, so that it can use the stored copy.
      queries: { staleTime: 60_000, retry: shouldRetry, retryDelay, networkMode: 'always' },
      // A write may have worked although the answer got lost, so only the user repeats it.
      mutations: { retry: false, networkMode: 'always' },
    },
  });
}

/** Refreshes outdated data when the app returns to the foreground. Returns the clean-up. */
export function watchAppFocus() {
  if (Platform.OS === 'web') return () => undefined;
  const subscription = AppState.addEventListener('change', (state) => {
    focusManager.setFocused(state === 'active');
  });
  return () => subscription.remove();
}
