/**
 * @file test.ts
 * @description The client against a stubbed network: address, token, errors, time limit and
 *   cancelling.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module lib/api/__tests__/client
 */
import { api, setTokenSource, unwrap } from '@/lib/api';

const QUERY = { lat: 6.9, lng: 80.6 };
const fetchMock = jest.fn<Promise<Response>, [Request, RequestInit]>();

jest.mock('@/lib/env', () => ({
  env: { apiMode: 'live', apiUrl: 'https://api.example.test' },
}));

beforeAll(() => {
  globalThis.fetch = fetchMock as unknown as typeof fetch;
});

beforeEach(() => fetchMock.mockReset());
afterEach(() => jest.useRealTimers());

function json(body: unknown, status = 200, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers },
  });
}

const nearby = (signal?: AbortSignal) =>
  unwrap(api.GET('/v1/discover/nearby', { params: { query: QUERY }, signal }));

test('returns typed data and sends no token without a session', async () => {
  fetchMock.mockResolvedValue(json({ places: [] }));
  await expect(nearby()).resolves.toEqual({ places: [] });
  const request = fetchMock.mock.calls[0]?.[0];
  expect(request?.url).toBe('https://api.example.test/v1/discover/nearby?lat=6.9&lng=80.6');
  expect(request?.headers.get('Authorization')).toBeNull();
});

test('asks for the token before every request', async () => {
  const tokens = ['first', 'second'];
  setTokenSource(async () => tokens.shift() ?? null);
  fetchMock.mockImplementation(async () => json({ places: [] }));
  await nearby();
  await nearby();
  expect(fetchMock.mock.calls.map(([request]) => request.headers.get('Authorization'))).toEqual([
    'Bearer first',
    'Bearer second',
  ]);
  setTokenSource(async () => null);
});

test('turns a problem document into an ApiError with the waiting time', async () => {
  const body = {
    type: 'rate_limited',
    title: 'Too many requests',
    status: 429,
    detail: 'Try again later.',
    request_id: 'req-1',
  };
  fetchMock.mockResolvedValue(json(body, 429, { 'Retry-After': '17' }));
  await expect(nearby()).rejects.toMatchObject({
    name: 'ApiError',
    type: 'rate_limited',
    status: 429,
    requestId: 'req-1',
    retryAfterS: 17,
    isPassing: false,
  });
});

test('keeps the invalid fields of a validation error', async () => {
  const errors = [{ location: 'query.lat', message: 'Too small' }];
  fetchMock.mockResolvedValue(
    json({ type: 'validation_error', title: '', status: 422, detail: '', errors }, 422),
  );
  await expect(nearby()).rejects.toMatchObject({ type: 'validation_error', fields: errors });
});

test('an error page of a proxy becomes a generic error', async () => {
  fetchMock.mockResolvedValue(
    new Response('<html>Bad gateway</html>', { status: 502, headers: { 'X-Request-ID': 'req-2' } }),
  );
  await expect(nearby()).rejects.toMatchObject({
    type: 'unexpected_answer',
    status: 502,
    requestId: 'req-2',
    retryAfterS: null,
  });
});

test('a missing connection is reported as such', async () => {
  fetchMock.mockRejectedValue(new TypeError('Network request failed'));
  await expect(nearby()).rejects.toMatchObject({ type: 'network', status: 0, isPassing: true });
});

function neverAnswer() {
  fetchMock.mockImplementation(
    (_, { signal }) =>
      new Promise((_resolve, reject) => {
        const fail = () => reject(new Error('aborted'));
        if (signal?.aborted) fail();
        signal?.addEventListener('abort', fail);
      }),
  );
}

test('gives up after the time limit', async () => {
  jest.useFakeTimers();
  neverAnswer();
  const result = expect(nearby()).rejects.toMatchObject({ type: 'timeout', isPassing: true });
  await jest.advanceTimersByTimeAsync(20_000);
  await result;
});

test('a cancelled request is not reported as a network failure', async () => {
  neverAnswer();
  const controller = new AbortController();
  const result = expect(nearby(controller.signal)).rejects.toThrow('aborted');
  controller.abort();
  await result;
});
