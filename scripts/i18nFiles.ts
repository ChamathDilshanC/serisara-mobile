/**
 * @file i18nFiles.ts
 * @description Where the translation files and the review table lie.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module scripts/i18nFiles
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import type { Tree } from './i18nReview.ts';

// npm starts scripts in the root of the repository.
export const REVIEW_FILE = join('i18n-review', 'serisara-strings.csv');

export const localeFile = (language: string) =>
  join('src', 'lib', 'i18n', 'locales', `${language}.json`);

export const readLocale = (language: string) =>
  JSON.parse(readFileSync(localeFile(language), 'utf8')) as Tree;
