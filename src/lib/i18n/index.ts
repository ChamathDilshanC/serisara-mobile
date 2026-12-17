/**
 * @file index.ts
 * @description Translations. Used is the language chosen in the app, then the language of the
 *   device, then English.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module lib/i18n/index
 */
import { getLocales } from 'expo-localization';
import { createInstance } from 'i18next';
import { initReactI18next, useTranslation } from 'react-i18next';

import { storage } from '@/lib/storage';

import en from './locales/en.json';
import si from './locales/si.json';
import ta from './locales/ta.json';

export const LANGUAGES = ['en', 'si', 'ta'] as const;
export type Language = (typeof LANGUAGES)[number];

/** Turns a language tag into one of our languages, or null. */
export function toLanguage(tag: string | null | undefined): Language | null {
  return LANGUAGES.find((language) => language === tag) ?? null;
}

function deviceLanguage(): Language {
  for (const { languageCode } of getLocales()) {
    const language = toLanguage(languageCode);
    if (language) return language;
  }
  return 'en';
}

/** Where the choice is stored. */
export const LANGUAGE_KEY = 'language';

const i18n = createInstance();
void i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, si: { translation: si }, ta: { translation: ta } },
  lng: toLanguage(storage.getItem(LANGUAGE_KEY)) ?? deviceLanguage(),
  fallbackLng: 'en',
  // React Native shows text as it is, so nothing has to be escaped.
  interpolation: { escapeValue: false },
});

/** The language that is shown now. Also the `language` of API calls. */
export function useLanguage(): Language {
  return toLanguage(useTranslation().i18n.language) ?? 'en';
}

/** Changes the language at once and for the next starts. */
export function setLanguage(language: Language) {
  storage.setItem(LANGUAGE_KEY, language);
  void i18n.changeLanguage(language);
}

export { i18n, useTranslation };
