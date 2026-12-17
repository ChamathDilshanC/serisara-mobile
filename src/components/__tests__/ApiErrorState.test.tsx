/**
 * @file ApiErrorState.test.tsx
 * @description Texts and the waiting time of failed API calls.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module components/__tests__/ApiErrorState
 */
import { act, render, screen, userEvent } from '@testing-library/react-native';

import { ApiError } from '@/lib/api';

import { ApiErrorState } from '../ApiErrorState';

const problem = (type: string, status: number, rest = {}) =>
  new ApiError({ type, status, detail: 'internal text', ...rest });

test.each([
  [problem('network', 0), 'No connection', true],
  [problem('timeout', 0), 'No connection', true],
  [problem('provider_failed', 502), 'Not available right now', true],
  [problem('quota_exhausted', 503), "Today's limit is reached", false],
  // The daily limit of one user. Nobody wants to count down nine hours.
  [problem('rate_limited', 429, { retryAfterS: 32_400 }), "Today's limit is reached", false],
  [problem('route_not_found', 404), 'No route found', false],
  [problem('place_not_found', 404), 'Not found', false],
  [problem('unauthorized', 401), 'Please sign in', false],
  [new TypeError('bug'), 'Something went wrong', true],
])('%s', async (error, title, canRetry) => {
  await render(<ApiErrorState error={error} onRetry={jest.fn()} />);
  expect(screen.getByText(title)).toBeOnTheScreen();
  expect(screen.queryAllByRole('button', { name: 'Try again' })).toHaveLength(canRetry ? 1 : 0);
  expect(screen.queryByText(/internal text/)).toBeNull();
});

test('an unexpected error shows the request ID', async () => {
  const error = problem('internal_error', 500, { requestId: 'req-7' });
  await render(<ApiErrorState error={error} onRetry={jest.fn()} />);
  expect(screen.getByText('Request req-7')).toBeOnTheScreen();
});

test('a rate limit counts down before another try is possible', async () => {
  jest.useFakeTimers();
  const onRetry = jest.fn();
  const error = problem('rate_limited', 429, { retryAfterS: 2 });
  await render(<ApiErrorState error={error} onRetry={onRetry} />);
  expect(
    screen.getByRole('button', { name: 'Try again in 2 s', disabled: true }),
  ).toBeOnTheScreen();
  await act(async () => jest.advanceTimersByTime(1000));
  expect(screen.getByRole('button', { name: 'Try again in 1 s' })).toBeOnTheScreen();
  await act(async () => jest.advanceTimersByTime(1000));
  jest.useRealTimers();
  await userEvent.press(screen.getByRole('button', { name: 'Try again' }));
  expect(onRetry).toHaveBeenCalledTimes(1);
});
