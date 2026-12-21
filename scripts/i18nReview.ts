/**
 * @file i18nReview.ts
 * @description Turns the translation files into a table for native speakers, and checks what
 *   comes back.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-21
 * @module scripts/i18nReview
 */
import { contextOf, reviewNote } from './i18nContext.ts';

export type Tree = { [key: string]: string | Tree };
type Row = Record<string, string>;

const COLUMNS = [
  'key',
  'screen',
  'context',
  'max_length',
  'english',
  'sinhala_current',
  'sinhala_suggested',
  'tamil_current',
  'tamil_suggested',
  'reviewer_notes',
];
export const LANGUAGES = { si: 'sinhala', ta: 'tamil' } as const;
export type Reviewed = keyof typeof LANGUAGES;

/** Tells Excel that the file is UTF-8. */
const BYTE_ORDER_MARK = '\uFEFF';

/** All texts by their full key, for example "auth.errors.network". */
export function flatten(tree: Tree, prefix = ''): [string, string][] {
  return Object.entries(tree).flatMap(([key, value]) =>
    typeof value === 'string'
      ? [[prefix + key, value] as [string, string]]
      : flatten(value, `${prefix}${key}.`),
  );
}

/** What a reader counts: a letter with its vowel sign is one character. */
export const visibleLength = (text: string) =>
  [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text)].length;

const placeholders = (text: string) => (text.match(/\{\{[^}]*\}\}/g) ?? []).sort().join(' ');

/** Spreadsheets take such a cell for a formula. A space in front keeps it a text. */
const asCell = (text: string) => (/^[=+\-@]/.test(text) ? ` ${text}` : text);

const quote = (cell: string) => (/[",\n\r]/.test(cell) ? `"${cell.replaceAll('"', '""')}"` : cell);

/** The table for the reviewer, with empty columns for suggestions. */
export function toCsv(english: Tree, translated: Record<Reviewed, Tree>): string {
  const current = {
    si: new Map(flatten(translated.si)),
    ta: new Map(flatten(translated.ta)),
  };
  const rows = flatten(english).map(([key, text]) => {
    const { screen, context, maxLength } = contextOf(key);
    return [
      key,
      screen,
      context,
      maxLength === null ? '' : String(maxLength),
      asCell(text),
      asCell(current.si.get(key) ?? ''),
      '',
      asCell(current.ta.get(key) ?? ''),
      '',
      reviewNote(key),
    ];
  });
  const lines = [COLUMNS, ...rows].map((cells) => cells.map(quote).join(','));
  return `${BYTE_ORDER_MARK}${lines.join('\n')}\n`;
}

/**
 * Reads a table that a spreadsheet has saved, also with semicolons, which Excel uses in some
 * countries.
 *
 * @throws Error if a column is missing.
 */
export function parseCsv(file: string): Row[] {
  const text = file.replace(BYTE_ORDER_MARK, '');
  const separator = /^"?key"?;/.test(text) ? ';' : ',';
  const lines: string[][] = [];
  let cells: string[] = [];
  let cell = '';
  let isQuoted = false;
  for (let at = 0; at < text.length; at += 1) {
    const sign = text.charAt(at);
    if (isQuoted) {
      if (sign !== '"') cell += sign;
      else if (text.charAt(at + 1) === '"') {
        cell += '"';
        at += 1;
      } else isQuoted = false;
    } else if (sign === '"') isQuoted = true;
    else if (sign === separator || sign === '\n') {
      cells.push(cell);
      cell = '';
      if (sign === '\n') {
        lines.push(cells);
        cells = [];
      }
    } else if (sign !== '\r') cell += sign;
  }
  if (cell || cells.length > 0) lines.push([...cells, cell]);
  const [header = [], ...rows] = lines;
  const missing = ['key', 'sinhala_suggested', 'tamil_suggested'].filter(
    (column) => !header.includes(column),
  );
  if (missing.length > 0) throw new Error(`These columns are missing: ${missing.join(', ')}.`);
  return rows
    .filter((row) => row.some((value) => value.trim() !== ''))
    .map((row) => Object.fromEntries(header.map((column, index) => [column, row[index] ?? ''])));
}

function problemsOf(key: string, english: string, text: string): string[] {
  const { maxLength } = contextOf(key);
  const length = visibleLength(text);
  const problems: string[] = [];
  if (placeholders(text) !== placeholders(english)) {
    problems.push(`must contain exactly these placeholders: ${placeholders(english) || 'none'}`);
  }
  if (maxLength !== null && length > maxLength) {
    problems.push(`has ${length} characters, but only ${maxLength} fit`);
  }
  if (text.includes('\n')) problems.push('must be one line');
  return problems;
}

/**
 * Collects the filled "suggested" columns.
 *
 * @returns The suggestions by language and key, and every problem. With a problem, nothing may be
 *   written.
 */
export function readSuggestions(english: Tree, rows: Row[]) {
  const texts = new Map(flatten(english));
  const suggestions: Record<Reviewed, Map<string, string>> = { si: new Map(), ta: new Map() };
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const row of rows) {
    const key = row.key?.trim() ?? '';
    const source = texts.get(key);
    if (source === undefined || seen.has(key)) {
      problems.push(`${key || '(empty)'}: the key is unknown or appears twice`);
      continue;
    }
    seen.add(key);
    for (const [language, name] of Object.entries(LANGUAGES) as [Reviewed, string][]) {
      const text = row[`${name}_suggested`]?.trim();
      if (!text) continue;
      problems.push(...problemsOf(key, source, text).map((why) => `${key}, ${name}: ${why}`));
      suggestions[language].set(key, text);
    }
  }
  return { suggestions, problems };
}

/** A copy of the tree with the suggestions in place. Order and all other texts stay. */
export function applySuggestions(tree: Tree, suggestions: Map<string, string>, prefix = ''): Tree {
  return Object.fromEntries(
    Object.entries(tree).map(([key, value]) => [
      key,
      typeof value === 'string'
        ? (suggestions.get(prefix + key) ?? value)
        : applySuggestions(value, suggestions, `${prefix}${key}.`),
    ]),
  );
}
