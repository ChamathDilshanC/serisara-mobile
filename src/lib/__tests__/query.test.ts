/**
 * @file query.test.ts
 * @description Which failed queries are repeated.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module lib/__tests__/query
 */
import { onlineManager } from '@tanstack/react-query';

import { ApiError } from '@/lib/api';
import { createQueryClient } from '@/lib/query';

const { retry, retryDelay } = createQueryClient().getDefaultOptions().queries ?? {};
const error = (type: string, status: number) => new ApiError({ type, status, detail: '' });

function retries(failures: number, failure: Error) {
  if (typeof retry !== 'function') throw new Error('The retry rule is missing.');
  return retry(failures, failure);
}

test.each(['network', 'timeout', 'provider_failed'])('repeats what can pass: %s', (type) => {
  expect(retries(0, error(type, 0))).toBe(true);
  expect(retries(2, error(type, 0))).toBe(false);
});

test('repeats nothing without a connection', () => {
  onlineManager.setOnline(false);
  expect(retries(0, error('network', 0))).toBe(false);
  onlineManager.setOnline(true);
});

test.each([
  ['rate_limited', 429],
  ['quota_exhausted', 503],
  ['validation_error', 422],
  ['unauthorized', 401],
])('does not repeat %s', (type, status) => {
  expect(retries(0, error(type, status))).toBe(false);
});

test('a programming error is not repeated', () => {
  expect(retries(0, new TypeError('bug'))).toBe(false);
});

test('waits longer after each failure', () => {
  if (typeof retryDelay !== 'function') throw new Error('The delay rule is missing.');
  expect(retryDelay(0, error('network', 0))).toBeLessThanOrEqual(2000);
  expect(retryDelay(1, error('network', 0))).toBeGreaterThanOrEqual(2000);
});
