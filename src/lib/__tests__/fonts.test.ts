/**
 * @file fonts.test.ts
 * @description The fonts of each language, and that every one of them is bundled.
 * @author ChamathDilshanC
 * @created 2026-12-22
 * @lastModified 2026-12-23
 * @module lib/__tests__/fonts
 */
import { FONT_FILES, fontVariables } from '@/lib/fonts';
import { LANGUAGES } from '@/lib/i18n';
import { fontFaces, fonts } from '@/theme/tokens';

test('English uses Plus Jakarta Sans for titles and Inter for text', () => {
  expect(fontVariables('en')).toEqual({
    '--font-title': 'PlusJakartaSans_700Bold',
    '--font-heading': 'PlusJakartaSans_600SemiBold',
    '--font-body': 'Inter_400Regular',
    '--font-medium': 'Inter_500Medium',
    '--font-label': 'Inter_600SemiBold',
  });
});

test.each([
  ['si', 'NotoSansSinhala'],
  ['ta', 'NotoSansTamil'],
] as const)('%s uses %s for every role', (language, family) => {
  for (const name of Object.values(fontVariables(language))) {
    expect(name.startsWith(`${family}_`)).toBe(true);
  }
});

test('every role of every language has a variable and a bundled file', () => {
  for (const language of LANGUAGES) {
    const variables = fontVariables(language);
    expect(Object.keys(variables)).toEqual(
      Object.values(fonts).map((value) => value.slice('var('.length, -1)),
    );
    for (const name of Object.values(variables)) expect(FONT_FILES).toHaveProperty(name);
  }
});

test('no file is bundled that no language uses', () => {
  const used = new Set(Object.values(fontFaces).flatMap((faces) => Object.values(faces)));
  expect(new Set(Object.keys(FONT_FILES))).toEqual(used);
});
