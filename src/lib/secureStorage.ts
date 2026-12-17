/**
 * @file secureStorage.ts
 * @description Keeps the session in the Keychain or Keystore. Browsers use secureStorage.web.ts.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module lib/secureStorage
 */
import * as SecureStore from 'expo-secure-store';

/** The systems may refuse values above 2048 bytes, and a session is larger than that. */
const PART_LENGTH = 2000;

const partKey = (key: string, index: number) => `${key}.${index}`;

async function countParts(key: string) {
  return Number((await SecureStore.getItemAsync(key)) ?? 0);
}

/**
 * Splits values into parts. The entry under the plain key holds the number of parts.
 *
 * If the app is stopped halfway through writing, the parts no longer form valid JSON. Supabase then
 * treats the session as missing, and the user signs in again.
 */
export const secureStorage = {
  async getItem(key: string): Promise<string | null> {
    const count = await countParts(key);
    if (!count) return null;
    const parts = await Promise.all(
      Array.from({ length: count }, (_, index) => SecureStore.getItemAsync(partKey(key, index))),
    );
    if (parts.includes(null)) return null;
    try {
      return decodeURIComponent(parts.join(''));
    } catch {
      return null;
    }
  },

  async setItem(key: string, value: string): Promise<void> {
    const before = await countParts(key);
    // Encoded text is plain ASCII, so characters and bytes are the same.
    const text = encodeURIComponent(value);
    const count = Math.ceil(text.length / PART_LENGTH);
    for (let index = 0; index < count; index += 1) {
      const part = text.slice(index * PART_LENGTH, (index + 1) * PART_LENGTH);
      await SecureStore.setItemAsync(partKey(key, index), part);
    }
    await SecureStore.setItemAsync(key, String(count));
    for (let index = count; index < before; index += 1) {
      await SecureStore.deleteItemAsync(partKey(key, index));
    }
  },

  async removeItem(key: string): Promise<void> {
    const count = await countParts(key);
    await SecureStore.deleteItemAsync(key);
    for (let index = 0; index < count; index += 1) {
      await SecureStore.deleteItemAsync(partKey(key, index));
    }
  },
};
