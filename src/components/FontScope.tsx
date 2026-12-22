/**
 * @file FontScope.tsx
 * @description Gives every text below it the fonts of the language shown: Montserrat and Inter
 *   for English, Noto Sans Sinhala or Noto Sans Tamil for the others.
 * @author ChamathDilshanC
 * @created 2026-12-22
 * @lastModified 2026-12-22
 * @module components/FontScope
 */
import { vars } from 'nativewind';
import { type ReactNode, useMemo } from 'react';
import { View } from 'react-native';

import { fontVariables } from '@/lib/fonts';
import { useLanguage } from '@/lib/i18n';

/** Sheets and dialogs are rendered inside it too, so they get the same fonts. */
export function FontScope({ children }: { children: ReactNode }) {
  const language = useLanguage();
  const style = useMemo(() => vars(fontVariables(language)), [language]);
  return (
    <View testID="font-scope" style={[{ flex: 1 }, style]}>
      {children}
    </View>
  );
}
