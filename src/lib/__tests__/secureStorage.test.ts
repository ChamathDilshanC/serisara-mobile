/**
 * @file secureStorage.test.ts
 * @description The session is larger than one entry of the Keychain may be.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module lib/__tests__/secureStorage
 */
import * as SecureStore from 'expo-secure-store';

import { secureStorage } from '../secureStorage';

const stored = jest.mocked(SecureStore.setItemAsync);

test('long values with Sinhala text and emoji survive, in parts of at most 2048 bytes', async () => {
  const value = JSON.stringify({ name: 'නිමල් 👋', token: 'x'.repeat(5000) });
  await secureStorage.setItem('session', value);
  expect(await secureStorage.getItem('session')).toBe(value);
  for (const [, part] of stored.mock.calls) {
    expect(new TextEncoder().encode(part).length).toBeLessThanOrEqual(2048);
  }
});

test('a shorter value leaves no old parts behind, and removing leaves nothing', async () => {
  await secureStorage.setItem('session', 'a'.repeat(5000));
  await secureStorage.setItem('session', 'b');
  expect(await SecureStore.getItemAsync('session.1')).toBeNull();
  expect(await secureStorage.getItem('session')).toBe('b');
  await secureStorage.removeItem('session');
  expect(await SecureStore.getItemAsync('session.0')).toBeNull();
  expect(await secureStorage.getItem('session')).toBeNull();
});

test('a missing or broken part counts as no value', async () => {
  await secureStorage.setItem('session', 'a'.repeat(5000));
  await SecureStore.deleteItemAsync('session.1');
  expect(await secureStorage.getItem('session')).toBeNull();
  await secureStorage.setItem('session', 'a');
  await SecureStore.setItemAsync('session.0', '%');
  expect(await secureStorage.getItem('session')).toBeNull();
});
