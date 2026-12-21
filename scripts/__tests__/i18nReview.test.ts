/**
 * @file i18nReview.test.ts
 * @description The review table for native speakers: complete, up to date, and strict when it
 *   comes back.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-21
 * @module scripts/__tests__/i18nReview
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { contextOf } from '../i18nContext.ts';
import { readLocale, REVIEW_FILE } from '../i18nFiles.ts';
import {
  applySuggestions,
  flatten,
  parseCsv,
  readSuggestions,
  toCsv,
  visibleLength,
} from '../i18nReview.ts';

const english = readLocale('en');
const translated = { si: readLocale('si'), ta: readLocale('ta') };
const csv = toCsv(english, translated);

/** The table as a reviewer returns it, with some cells filled. */
function review(cells: Record<string, Record<string, string>>) {
  return parseCsv(csv).map((row) => ({ ...row, ...cells[row.key ?? ''] }));
}

test('the committed table is up to date: run "npm run i18n:export" if this fails', () => {
  expect(readFileSync(REVIEW_FILE, 'utf8').replaceAll('\r', '')).toBe(csv);
});

test('every text has a row with its context, and every named picture exists', () => {
  const rows = parseCsv(csv);
  expect(rows.map(({ key }) => key)).toEqual(flatten(english).map(([key]) => key));
  for (const row of rows) {
    expect([row.key, row.screen === '', row.context === '']).toEqual([row.key, false, false]);
    for (const picture of row.screen?.match(/[\w-]+\.png/g) ?? []) {
      expect([picture, existsSync(join('docs/design/screenshots', picture))]).toEqual([
        picture,
        true,
      ]);
    }
  }
  expect(() => contextOf('made.up')).toThrow('Describe "made.up"');
});

test('the present texts keep the limits that a suggestion has to keep', () => {
  for (const tree of [english, translated.si, translated.ta]) {
    for (const [key, text] of flatten(tree)) {
      const { maxLength } = contextOf(key);
      expect([key, visibleLength(text) > (maxLength ?? Infinity)]).toEqual([key, false]);
    }
  }
});

test('a letter with its signs counts once', () => {
  expect(visibleLength('කි')).toBe(1);
  expect(visibleLength('தமிழ்')).toBe(3);
});

test('a table without suggestions changes nothing', () => {
  const { suggestions, problems } = readSuggestions(english, parseCsv(csv));
  expect(problems).toEqual([]);
  expect(applySuggestions(translated.si, suggestions.si)).toEqual(translated.si);
});

test('suggestions replace only their own text', () => {
  const rows = review({
    'auth.codeText': { sinhala_suggested: ' {{email}} වෙත එවා ඇත ' },
    'tabs.home': { tamil_suggested: 'முகப்பு, "வீடு"' },
  });
  const { suggestions, problems } = readSuggestions(english, rows);
  expect(problems).toEqual([]);
  const si = new Map(flatten(applySuggestions(translated.si, suggestions.si)));
  const ta = new Map(flatten(applySuggestions(translated.ta, suggestions.ta)));
  expect(si.get('auth.codeText')).toBe('{{email}} වෙත එවා ඇත');
  expect(ta.get('tabs.home')).toBe('முகப்பு, "வீடு"');
  const changed = flatten(translated.si).filter(([key, text]) => si.get(key) !== text);
  expect(changed.map(([key]) => key)).toEqual(['auth.codeText']);
  expect([...si.keys()]).toEqual(flatten(translated.si).map(([key]) => key));
});

test.each([
  ['auth.codeText', 'එවා ඇත', 'must contain exactly these placeholders: {{email}}'],
  ['auth.codeText', '{{mail}} එවා ඇත', 'must contain exactly these placeholders: {{email}}'],
  ['tabs.home', '{{name}}', 'must contain exactly these placeholders: none'],
  ['home.search', 'ස'.repeat(23), 'has 23 characters, but only 22 fit'],
  ['tabs.home', 'a\nb', 'must be one line'],
])('%s refuses %j', (key, text, problem) => {
  const { problems } = readSuggestions(english, review({ [key]: { sinhala_suggested: text } }));
  expect(problems).toEqual([`${key}, sinhala: ${problem}`]);
});

test('unknown and repeated keys are refused', () => {
  const [first = {}] = parseCsv(csv);
  const { problems } = readSuggestions(english, [first, first, { key: 'made.up' }]);
  expect(problems).toHaveLength(2);
});

test('tables of other spreadsheets are understood', () => {
  const rows = parseCsv(
    '\uFEFFkey;sinhala_suggested;tamil_suggested\r\na;"x; ""y""\nz";\r\n;;\r\nb;;t',
  );
  expect(rows).toEqual([
    { key: 'a', sinhala_suggested: 'x; "y"\nz', tamil_suggested: '' },
    { key: 'b', sinhala_suggested: '', tamil_suggested: 't' },
  ]);
  expect(() => parseCsv('key,english\na,b')).toThrow('sinhala_suggested, tamil_suggested');
});

test('no cell looks like a formula', () => {
  for (const row of parseCsv(csv)) {
    expect(Object.values(row).filter((cell) => /^[=+\-@]/.test(cell))).toEqual([]);
  }
  const risky = { route: { google: '+ 10 min' } };
  const [row] = parseCsv(toCsv(risky, { si: risky, ta: risky }));
  expect(row).toMatchObject({ english: ' + 10 min', sinhala_current: ' + 10 min' });
});
