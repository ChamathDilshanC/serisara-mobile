/**
 * @file secureStorage.web.ts
 * @description Keeps the session in the browser, which has no Keychain. The browser is only used
 *   for development.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module lib/secureStorage.web
 */
export const secureStorage = {
  getItem: async (key: string) => window.localStorage.getItem(key),
  setItem: async (key: string, value: string) => window.localStorage.setItem(key, value),
  removeItem: async (key: string) => window.localStorage.removeItem(key),
};
