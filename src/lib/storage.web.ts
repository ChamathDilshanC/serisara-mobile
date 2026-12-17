/**
 * @file storage.web.ts
 * @description Small values that survive a restart, in a browser.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module lib/storage.web
 */
import type { StateStorage } from 'zustand/middleware';

export const storage: StateStorage = {
  getItem: (key) => window.localStorage.getItem(key),
  setItem: (key, value) => window.localStorage.setItem(key, value),
  removeItem: (key) => window.localStorage.removeItem(key),
};
