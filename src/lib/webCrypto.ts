/**
 * @file webCrypto.ts
 * @description Gives React Native the parts of the browser's crypto object that Supabase looks
 *   for. Without them it would fall back to predictable random numbers.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module lib/webCrypto
 */
import * as Crypto from 'expo-crypto';

if (typeof globalThis.crypto?.subtle === 'undefined') {
  const subset = {
    getRandomValues: Crypto.getRandomValues,
    randomUUID: Crypto.randomUUID,
    subtle: {
      digest: (_algorithm: 'SHA-256', data: BufferSource) =>
        Crypto.digest(Crypto.CryptoDigestAlgorithm.SHA256, data),
    },
  };
  Object.defineProperty(globalThis, 'crypto', { value: subset, configurable: true });
}
