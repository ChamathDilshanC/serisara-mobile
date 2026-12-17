/**
 * @file errors.ts
 * @description The one error type that API calls throw.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module lib/api/errors
 */
import type { components } from './schema';

type Problem = components['schemas']['Problem'];

/** Problems that can pass by themselves, so that a retry makes sense. */
const PASSING = new Set([
  'network',
  'timeout',
  'provider_failed',
  'service_unavailable',
  'database_unavailable',
  'rate_limiter_unavailable',
  'auth_unavailable',
  'storage_unavailable',
]);

interface ApiErrorFields {
  type: string;
  status: number;
  detail: string;
  requestId?: string | null;
  retryAfterS?: number | null;
  fields?: Problem['errors'];
}

/**
 * A failed API call.
 *
 * `type` is the stable code of the problem document, or `network`, `timeout` and
 * `unexpected_answer` for failures without one. `message` is written by the API in English, so
 * screens show their own translated text for the type instead.
 */
export class ApiError extends Error {
  readonly type: string;
  /** HTTP status, or 0 if there was no answer. */
  readonly status: number;
  readonly requestId: string | null;
  /** Seconds to wait before another try, from `Retry-After`. */
  readonly retryAfterS: number | null;
  readonly fields: NonNullable<Problem['errors']>;

  constructor({ type, status, detail, requestId, retryAfterS, fields }: ApiErrorFields) {
    super(detail);
    this.name = 'ApiError';
    this.type = type;
    this.status = status;
    this.requestId = requestId ?? null;
    this.retryAfterS = retryAfterS ?? null;
    this.fields = fields ?? [];
  }

  /** True if the same request may work a moment later. */
  get isPassing() {
    return PASSING.has(this.type);
  }
}

function isProblem(value: unknown): value is Problem {
  return typeof value === 'object' && value !== null && 'type' in value && 'detail' in value;
}

/** Translates an error response. Anything that is not a problem document becomes generic. */
export function toApiError(response: Response, body: unknown): ApiError {
  const seconds = Number(response.headers.get('Retry-After') ?? NaN);
  const common = {
    status: response.status,
    requestId: response.headers.get('X-Request-ID'),
    retryAfterS: Number.isFinite(seconds) && seconds >= 0 ? Math.ceil(seconds) : null,
  };
  if (!isProblem(body)) {
    return new ApiError({ ...common, type: 'unexpected_answer', detail: 'Unexpected answer.' });
  }
  return new ApiError({
    ...common,
    type: body.type,
    detail: body.detail,
    requestId: body.request_id ?? common.requestId,
    fields: body.errors,
  });
}
