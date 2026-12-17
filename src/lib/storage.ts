/**
 * @file storage.ts
 * @description Small values that survive a restart. Never put content from Google, tokens or
 *   positions here.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module lib/storage
 */
import Storage from 'expo-sqlite/kv-store';
import type { StateStorage } from 'zustand/middleware';

/** For the persist middleware of Zustand. Browsers use storage.web.ts. */
export const storage: StateStorage = {
  getItem: (key) => Storage.getItemSync(key),
  setItem: (key, value) => Storage.setItemSync(key, value),
  removeItem: (key) => {
    Storage.removeItemSync(key);
  },
};
