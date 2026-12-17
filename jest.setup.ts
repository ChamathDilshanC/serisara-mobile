/**
 * @file jest.setup.ts
 * @description Shared test setup. Tests always run in mock mode and never use the network.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module jest.setup
 */

process.env.EXPO_PUBLIC_API_MODE = 'mock';

jest.mock('expo-crypto', () => {
  let count = 0;
  const next = () => String((count += 1)).padStart(12, '0');
  return { randomUUID: () => `00000000-0000-4000-8000-${next()}` };
});

// The real store is a native database.
jest.mock('@/lib/storage', () => {
  const values = new Map<string, string>();
  return {
    storage: {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => void values.set(key, value),
      removeItem: (key: string) => void values.delete(key),
    },
  };
});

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
