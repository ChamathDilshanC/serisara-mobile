/**
 * @file jest.setup.ts
 * @description Shared test setup. Tests always run in mock mode and never use the network.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module jest.setup
 */

process.env.EXPO_PUBLIC_API_MODE = 'mock';

// No test asks the real device. The permission is "not asked yet" unless a test changes it.
jest.mock('expo-location', () => ({
  Accuracy: { Balanced: 3 },
  getForegroundPermissionsAsync: jest.fn(async () => ({ granted: false, canAskAgain: true })),
  requestForegroundPermissionsAsync: jest.fn(),
  getLastKnownPositionAsync: jest.fn(async () => null),
  getCurrentPositionAsync: jest.fn(async () => {
    throw new Error('No position in tests.');
  }),
}));
