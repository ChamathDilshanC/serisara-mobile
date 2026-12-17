/**
 * @file monitoring.test.ts
 * @description When errors are reported, and what never leaves the device.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module lib/__tests__/monitoring
 */
import { onlineManager } from '@tanstack/react-query';

import { ApiError } from '@/lib/api';
import { env } from '@/lib/env';
import {
  cleanBreadcrumb,
  cleanEvent,
  reportError,
  reportFailure,
  startMonitoring,
} from '@/lib/monitoring';

const mockInit = jest.fn();
const mockCapture = jest.fn();
jest.mock('@sentry/react-native', () => ({
  init: (...values: unknown[]) => mockInit(...values) as unknown,
  captureException: (...values: unknown[]) => mockCapture(...values) as unknown,
}));

const apiError = (type: string, status: number) =>
  new ApiError({ type, status, detail: '', requestId: 'req-1' });

test('without a DSN nothing is started or reported', () => {
  startMonitoring();
  reportError(new Error('bug'));
  expect(mockInit).not.toHaveBeenCalled();
  expect(mockCapture).not.toHaveBeenCalled();
});

describe('with a DSN', () => {
  beforeAll(() => {
    env.sentryDsn = 'https://key@example.test/1';
  });
  afterAll(() => {
    env.sentryDsn = undefined;
    onlineManager.setOnline(true);
  });

  test('it starts once, without personal data', () => {
    startMonitoring();
    startMonitoring();
    expect(mockInit).toHaveBeenCalledTimes(1);
    expect(mockInit).toHaveBeenCalledWith(
      expect.objectContaining({ sendDefaultPii: false, attachScreenshot: false }),
    );
  });

  test('an error of the API carries its request ID', () => {
    reportFailure(apiError('internal_error', 500));
    expect(mockCapture).toHaveBeenCalledWith(expect.any(ApiError), {
      tags: { api_error: 'internal_error', request_id: 'req-1' },
    });
  });

  test.each([
    ['a bug', new TypeError('bug'), 1],
    ['an answer nobody understands', apiError('unexpected_answer', 200), 1],
    ['a lost connection', apiError('network', 0), 0],
    ['a busy service', apiError('provider_failed', 502), 0],
    ['a guest', apiError('unauthorized', 401), 0],
    ['a rate limit', apiError('rate_limited', 429), 0],
  ])('%s', (_, error, reports) => {
    reportFailure(error);
    expect(mockCapture).toHaveBeenCalledTimes(reports);
  });

  test('nothing is reported without a connection', () => {
    onlineManager.setOnline(false);
    reportFailure(new TypeError('Network request failed'));
    expect(mockCapture).not.toHaveBeenCalled();
  });
});

test('breadcrumbs lose parameters and free text', () => {
  const clean = cleanBreadcrumb({
    category: 'fetch',
    message: 'me@example.com',
    data: {
      method: 'GET',
      status_code: 200,
      url: 'https://api.example.test/v1/discover/nearby?lat=7.29&lng=80.64',
      body: 'secret',
    },
  });
  expect(clean.data).toEqual({
    method: 'GET',
    status_code: 200,
    url: 'https://api.example.test/v1/discover/nearby',
  });
  expect(JSON.stringify(clean)).not.toMatch(/7\.29|me@example|secret/);
});

test('reports lose the user and the request', () => {
  const event = cleanEvent({
    type: undefined,
    message: 'bug',
    user: { email: 'me@example.com' },
    request: { url: 'serisara://auth?code=1' },
  });
  expect(event).toEqual({ type: undefined, message: 'bug' });
});
