/**
 * @file i18n-export.ts
 * @description Writes the review table for native speakers. Run it with "npm run i18n:export".
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module scripts/i18n-export
 */
import { writeFileSync } from 'node:fs';

import { readLocale, REVIEW_FILE } from './i18nFiles.ts';
import { toCsv } from './i18nReview.ts';

const csv = toCsv(readLocale('en'), { si: readLocale('si'), ta: readLocale('ta') });
writeFileSync(REVIEW_FILE, csv);
process.stdout.write(`Wrote ${REVIEW_FILE}\n`);
