/**
 * @file i18n-import.ts
 * @description Takes over the suggestions of a reviewer. Run it with "npm run i18n:import
 *   <file>".
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module scripts/i18n-import
 */
import { readFileSync, writeFileSync } from 'node:fs';

import { localeFile, readLocale } from './i18nFiles.ts';
import {
  applySuggestions,
  LANGUAGES,
  parseCsv,
  readSuggestions,
  type Reviewed,
} from './i18nReview.ts';

function run(file: string | undefined) {
  if (!file) throw new Error('Name the reviewed file: npm run i18n:import <file>');
  const rows = parseCsv(readFileSync(file, 'utf8'));
  const { suggestions, problems } = readSuggestions(readLocale('en'), rows);
  if (problems.length > 0) throw new Error(`Nothing was changed.\n${problems.join('\n')}`);
  for (const language of Object.keys(LANGUAGES) as Reviewed[]) {
    const changed = applySuggestions(readLocale(language), suggestions[language]);
    writeFileSync(localeFile(language), `${JSON.stringify(changed, null, 2)}\n`);
    process.stdout.write(`${language}: ${suggestions[language].size} suggestions\n`);
  }
  process.stdout.write('Now run "npm run i18n:export" and "npm test".\n');
}

try {
  run(process.argv[2]);
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
}
