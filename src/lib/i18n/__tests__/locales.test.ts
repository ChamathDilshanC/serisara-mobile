/**
 * @file locales.test.ts
 * @description All three languages must have the same keys and the same placeholders.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module lib/i18n/__tests__/locales
 */
import en from '../locales/en.json';
import si from '../locales/si.json';
import ta from '../locales/ta.json';

type Tree = { [key: string]: string | Tree };

function flatten(tree: Tree, prefix = ''): [string, string][] {
  return Object.entries(tree).flatMap(([key, value]) =>
    typeof value === 'string'
      ? [[prefix + key, value] as [string, string]]
      : flatten(value, `${prefix}${key}.`),
  );
}

const placeholders = (text: string) => (text.match(/\{\{\w+\}\}/g) ?? []).sort();
const english = flatten(en);

test.each([
  ['Sinhala', si],
  ['Tamil', ta],
])('%s is complete', (_, tree) => {
  const texts = new Map(flatten(tree));
  expect([...texts.keys()].sort()).toEqual(english.map(([key]) => key).sort());
  for (const [key, text] of english) {
    const translated = texts.get(key) ?? '';
    expect(translated.trim()).not.toBe('');
    expect([key, placeholders(translated)]).toEqual([key, placeholders(text)]);
  }
});
