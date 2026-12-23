/**
 * @file FontScope.tsx
 * @description Gives everything below it the fonts of the language shown and the Material 3
 *   theme of React Native Paper: Plus Jakarta Sans and Inter for English, Noto Sans Sinhala or
 *   Noto Sans Tamil for the others. Paper's icons are drawn with the app's own Lucide icons.
 * @author ChamathDilshanC
 * @created 2026-12-22
 * @lastModified 2026-12-23
 * @module components/FontScope
 */
import { vars } from 'nativewind';
import { type ReactNode, useMemo } from 'react';
import { View } from 'react-native';
import { PaperProvider } from 'react-native-paper';

import {
  BackIcon,
  CheckIcon,
  CloseIcon,
  ForwardIcon,
  type Icon,
  SearchIcon,
} from '@/components/ui';
import { fontVariables, scriptOf } from '@/lib/fonts';
import { useLanguage } from '@/lib/i18n';
import { paperTheme } from '@/theme/paper';

/**
 * The names under which Paper's own components ask for an icon. The app passes its icons to
 * Paper as components, so only these are needed; any other name draws nothing.
 */
const PAPER_ICONS: Record<string, Icon> = {
  check: CheckIcon,
  close: CloseIcon,
  magnify: SearchIcon,
  'arrow-left': BackIcon,
  'chevron-left': BackIcon,
  'chevron-right': ForwardIcon,
};

interface PaperIconProps {
  name: string;
  color?: string;
  size: number;
}

function PaperIcon({ name, color, size }: PaperIconProps) {
  const IconComponent = PAPER_ICONS[name];
  return IconComponent ? <IconComponent color={color} size={size} /> : null;
}

const SETTINGS = { icon: PaperIcon, rippleEffectEnabled: true };

/** Sheets and dialogs are rendered inside it too, so they get the same fonts. */
export function FontScope({ children }: { children: ReactNode }) {
  const language = useLanguage();
  const style = useMemo(() => vars(fontVariables(language)), [language]);
  const theme = useMemo(() => paperTheme(scriptOf(language)), [language]);
  // The view comes first, so that Paper's portals, which render below the provider, get the
  // fonts too.
  return (
    <View testID="font-scope" style={[{ flex: 1 }, style]}>
      <PaperProvider theme={theme} settings={SETTINGS}>
        {children}
      </PaperProvider>
    </View>
  );
}
