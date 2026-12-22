/**
 * @file jest.setup.ts
 * @description Shared test setup. Tests always run in mock mode and never use the network.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-22
 * @module jest.setup
 */

process.env.EXPO_PUBLIC_API_MODE = 'mock';

jest.mock('expo-crypto', () => {
  let count = 0;
  const next = () => String((count += 1)).padStart(12, '0');
  const { webcrypto } = jest.requireActual<{ webcrypto: Crypto }>('node:crypto');
  return {
    randomUUID: () => `00000000-0000-4000-8000-${next()}`,
    getRandomValues: (array: Uint8Array<ArrayBuffer>) => webcrypto.getRandomValues(array),
    digest: (algorithm: string, data: BufferSource) => webcrypto.subtle.digest(algorithm, data),
    CryptoDigestAlgorithm: { SHA256: 'SHA-256' },
  };
});

jest.mock('expo-secure-store', () => {
  const values = new Map<string, string>();
  return {
    getItemAsync: jest.fn(async (key: string) => values.get(key) ?? null),
    setItemAsync: jest.fn(async (key: string, value: string) => void values.set(key, value)),
    deleteItemAsync: jest.fn(async (key: string) => void values.delete(key)),
  };
});

jest.mock('expo-web-browser', () => ({
  WebBrowserResultType: { CANCEL: 'cancel' },
  openBrowserAsync: jest.fn(),
  openAuthSessionAsync: jest.fn(),
  maybeCompleteAuthSession: jest.fn(() => ({ type: 'failed', message: '' })),
}));

// The real store is a native database. Tests start on a device that has shown the intro, like
// every start after the first; the tests of the intro remove the mark.
jest.mock('@/lib/storage', () => {
  const values = new Map<string, string>([['intro-seen', 'yes']]);
  return {
    storage: {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => void values.set(key, value),
      removeItem: (key: string) => void values.delete(key),
      clear: () => values.clear(),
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
