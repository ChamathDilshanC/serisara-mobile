/**
 * @file ApiErrorState.tsx
 * @description Explains a failed API call in the user's language and offers another try where
 *   that can help.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module components/ApiErrorState
 */
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';

import { ApiError } from '@/lib/api';
import { useTranslation } from '@/lib/i18n';

import { ErrorState, OfflineIcon } from './ui';

interface ApiErrorStateProps {
  error: Error;
  onRetry: () => void;
}

// The API limits single users per minute and, for billed map services, per day.
const LONGEST_COUNTDOWN_S = 120;

/** Which text fits. An unknown code gets a general text with the request ID. */
function kindOf(error: Error) {
  if (!(error instanceof ApiError)) return 'unknown';
  if (error.type === 'network' || error.type === 'timeout') return 'network';
  if (error.type === 'quota_exhausted') return 'quota';
  if (error.type === 'route_not_found') return 'noRoute';
  if (error.status === 429) {
    return (error.retryAfterS ?? 0) > LONGEST_COUNTDOWN_S ? 'quota' : 'rateLimited';
  }
  if (error.status === 401) return 'unauthorized';
  if (error.status === 404) return 'notFound';
  return error.isPassing ? 'unavailable' : 'unknown';
}

const FINAL = new Set(['quota', 'noRoute', 'notFound']);

/** Counts down the seconds of `Retry-After`. Starts again for every new error. */
function useSecondsLeft(error: Error) {
  const total = error instanceof ApiError ? (error.retryAfterS ?? 0) : 0;
  const [state, setState] = useState({ error, left: total });
  if (state.error !== error) setState({ error, left: total });
  const isWaiting = state.left > 0;
  useEffect(() => {
    if (!isWaiting) return;
    const timer = setInterval(
      () => setState((previous) => ({ ...previous, left: previous.left - 1 })),
      1000,
    );
    return () => clearInterval(timer);
  }, [isWaiting, error]);
  return state.left;
}

export function ApiErrorState({ error, onRetry }: ApiErrorStateProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const seconds = useSecondsLeft(error);
  const kind = kindOf(error);
  const requestId = error instanceof ApiError ? error.requestId : null;
  return (
    <ErrorState
      icon={kind === 'network' ? OfflineIcon : undefined}
      title={t(`errors.${kind}.title`)}
      text={t(`errors.${kind}.text`)}
      note={kind === 'unknown' && requestId ? t('errors.request', { id: requestId }) : undefined}
      action={
        FINAL.has(kind)
          ? undefined
          : kind === 'unauthorized'
            ? { label: t('auth.signIn'), onPress: () => router.push('/sign-in') }
            : {
                label: seconds > 0 ? t('common.retryIn', { seconds }) : t('common.retry'),
                onPress: onRetry,
                isDisabled: seconds > 0,
              }
      }
    />
  );
}
