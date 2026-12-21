/**
 * @file client.ts
 * @description Typed client of the Serisara API. Adds the bearer token, a time limit and errors.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-21
 * @module lib/api/client
 */
import createClient, { type Middleware } from 'openapi-fetch';

import { env } from '@/lib/env';

import { ApiError, toApiError } from './errors';
import { answer } from './mock/server';
import type { components, paths } from './schema';

export type Schemas = components['schemas'];

/** The API itself gives up on the map provider after a few seconds, so a longer wait is pointless. */
const TIMEOUT_MS = 20_000;

type TokenSource = () => Promise<string | null>;
let readToken: TokenSource = async () => null;

/**
 * Sets where the access token comes from. Called once by the session code.
 *
 * The token is read for every request, because Supabase replaces it about once an hour.
 */
export function setTokenSource(source: TokenSource) {
  readToken = source;
}

const authorize: Middleware = {
  async onRequest({ request }) {
    const token = await readToken();
    if (token) request.headers.set('Authorization', `Bearer ${token}`);
    return request;
  },
};

/** Sends a request to the network, or to the fixtures in mock mode. */
async function transport(request: Request): Promise<Response> {
  if (env.apiMode === 'mock') return answer(request);
  const controller = new AbortController();
  const stop = () => controller.abort();
  let isLate = false;
  const timer = setTimeout(() => {
    isLate = true;
    stop();
  }, TIMEOUT_MS);
  if (request.signal?.aborted) stop();
  request.signal?.addEventListener('abort', stop);
  try {
    return await fetch(request, { signal: controller.signal });
  } catch (error) {
    // A cancelled request is not a failure. TanStack Query expects the original error.
    if (request.signal?.aborted) throw error;
    throw new ApiError({
      type: isLate ? 'timeout' : 'network',
      status: 0,
      detail: isLate ? 'The API did not answer in time.' : 'The API cannot be reached.',
    });
  } finally {
    clearTimeout(timer);
    request.signal?.removeEventListener('abort', stop);
  }
}

export const api = createClient<paths>({
  // A relative address cannot be turned into a Request, so mock mode gets a made-up host.
  baseUrl: env.apiUrl || 'http://mock.invalid',
  fetch: transport,
});
api.use(authorize);

/**
 * Waits for a call and returns its data.
 *
 * @example
 * const { places } = await unwrap(api.GET('/v1/discover/nearby', { params: { query } }));
 *
 * @throws ApiError if the API refuses or cannot be reached.
 */
export async function unwrap<T>(
  call: Promise<{ data?: T; error?: unknown; response: Response }>,
): Promise<T> {
  const { data, error, response } = await call;
  if (!response.ok) throw toApiError(response, error);
  // Undefined is the correct value of an answer without a body (204).
  return data as T;
}
