/**
 * @file analytics.test.ts
 * @description Usage statistics are off without a key.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module lib/__tests__/analytics
 */
import { resetAnalytics, startAnalytics, track } from '@/lib/analytics';
import { env } from '@/lib/env';

const mockStart = jest.fn();
const mockCapture = jest.fn();
const mockReset = jest.fn();
jest.mock('posthog-react-native', () => ({
  PostHog: class {
    capture = mockCapture;
    reset = mockReset;
    constructor(...values: unknown[]) {
      mockStart(...values);
    }
  },
}));

test('without a key nothing is started or counted', () => {
  startAnalytics();
  track('guide_downloaded', { places: 3 });
  expect(mockStart).not.toHaveBeenCalled();
  expect(mockCapture).not.toHaveBeenCalled();
});

test('with a key it counts events without knowing people', () => {
  env.posthogKey = 'phc_test';
  startAnalytics();
  track('guide_downloaded', { places: 3 });
  env.posthogKey = undefined;
  expect(mockStart).toHaveBeenCalledWith(
    'phc_test',
    expect.objectContaining({
      personProfiles: 'never',
      disableGeoip: true,
      captureAppLifecycleEvents: false,
    }),
  );
  expect(mockCapture).toHaveBeenCalledWith('guide_downloaded', { places: 3 });
  resetAnalytics();
  expect(mockReset).toHaveBeenCalled();
});
