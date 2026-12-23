/**
 * @file fonts.ts
 * @description The fonts the app bundles, and which of them each language uses. Only the
 *   weights in use are imported, one file each: the packages' own index would bundle all.
 * @author ChamathDilshanC
 * @created 2026-12-22
 * @lastModified 2026-12-23
 * @module lib/fonts
 */
import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { NotoSansSinhala_400Regular } from '@expo-google-fonts/noto-sans-sinhala/400Regular';
import { NotoSansSinhala_500Medium } from '@expo-google-fonts/noto-sans-sinhala/500Medium';
import { NotoSansSinhala_600SemiBold } from '@expo-google-fonts/noto-sans-sinhala/600SemiBold';
import { NotoSansTamil_400Regular } from '@expo-google-fonts/noto-sans-tamil/400Regular';
import { NotoSansTamil_500Medium } from '@expo-google-fonts/noto-sans-tamil/500Medium';
import { NotoSansTamil_600SemiBold } from '@expo-google-fonts/noto-sans-tamil/600SemiBold';
import { PlusJakartaSans_600SemiBold } from '@expo-google-fonts/plus-jakarta-sans/600SemiBold';
import { PlusJakartaSans_700Bold } from '@expo-google-fonts/plus-jakarta-sans/700Bold';

import type { Language } from '@/lib/i18n';
import { fontFaces } from '@/theme/tokens';

/** Every font file, under the name the tokens use. All are under the SIL Open Font License. */
export const FONT_FILES = {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  NotoSansSinhala_400Regular,
  NotoSansSinhala_500Medium,
  NotoSansSinhala_600SemiBold,
  NotoSansTamil_400Regular,
  NotoSansTamil_500Medium,
  NotoSansTamil_600SemiBold,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
};

const SCRIPTS = { en: 'latin', si: 'sinhala', ta: 'tamil' } as const;

/** The script whose fonts a language uses. */
export function scriptOf(language: Language) {
  return SCRIPTS[language];
}

/**
 * The CSS variables of the font roles for a language, for NativeWind's `vars()`.
 *
 * @example fontVariables('si')['--font-body'] // 'NotoSansSinhala_400Regular'
 */
export function fontVariables(language: Language): Record<`--font-${string}`, string> {
  const faces = fontFaces[scriptOf(language)];
  return Object.fromEntries(
    Object.entries(faces).map(([role, name]) => [`--font-${role}`, name]),
  ) as Record<`--font-${string}`, string>;
}
