/**
 * @file monitoring.ts
 * @description Error reports through Sentry. Does nothing unless the build has a DSN. Reports
 *   carry no account, position, search text or address with parameters.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-21
 * @module lib/monitoring
 */
import type { Breadcrumb, ErrorEvent, ReactNativeOptions } from '@sentry/react-native';
import { onlineManager } from '@tanstack/react-query';

import { ApiError } from './api';
import { env } from './env';

type Sentry = typeof import('@sentry/react-native');
let sentry: Sentry | null = null;

/** Removes the part of an address that can hold positions, search texts or sign-in codes. */
const withoutParameters = (url: string) => url.replace(/[?#].*$/, '');

/**
 * Keeps the fields that help and drops everything else, because a breadcrumb can hold any text
 * of the app.
 */
export function cleanBreadcrumb({ type, category, level, timestamp, data }: Breadcrumb) {
  const url: unknown = data?.url;
  return {
    type,
    category,
    level,
    timestamp,
    data: {
      method: data?.method as unknown,
      status_code: data?.status_code as unknown,
      url: typeof url === 'string' ? withoutParameters(url) : undefined,
    },
  };
}

/** Removes who was affected. What went wrong is enough. */
export function cleanEvent(event: ErrorEvent): ErrorEvent {
  const { user: _user, request: _request, ...rest } = event;
  return rest;
}

const options = (dsn: string): ReactNativeOptions => ({
  dsn,
  environment: __DEV__ ? 'development' : 'production',
  sendDefaultPii: false,
  // Both can show what the user sees or where they are.
  attachScreenshot: false,
  attachViewHierarchy: false,
  // These bypass the two functions above.
  enableNetworkBreadcrumbs: false,
  enableAutoBreadcrumbTracking: false,
  beforeBreadcrumb: cleanBreadcrumb,
  beforeSend: cleanEvent,
});

/** Call it once at the start. */
export function startMonitoring() {
  const dsn = env.sentryDsn;
  if (!dsn || sentry) return;
  // An import would run the library in builds that do not use it.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  sentry = require('@sentry/react-native') as Sentry;
  sentry.init(options(dsn));
}

/** Reports an error. The request ID leads to the same request in the logs of the API. */
export function reportError(error: unknown) {
  const tags =
    error instanceof ApiError ? { api_error: error.type, request_id: error.requestId } : {};
  sentry?.captureException(error, { tags });
}

/**
 * Reports a failed query or mutation if it points to a mistake of ours. A lost connection, a
 * refused request or a busy service is part of normal use.
 */
export function reportFailure(error: Error) {
  if (!onlineManager.isOnline()) return;
  const isExpected =
    error instanceof ApiError &&
    (error.isPassing ||
      // MET Norway did not answer. The API reports that itself.
      error.type === 'weather_unavailable' ||
      (error.status < 500 && error.type !== 'unexpected_answer'));
  if (!isExpected) reportError(error);
}
