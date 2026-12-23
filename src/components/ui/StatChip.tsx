/**
 * @file StatChip.tsx
 * @description One fact with an icon. Takes any icon and text, so a new kind of fact, such as the
 *   weather, needs no change here.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module components/ui/StatChip
 */
import { Text, View } from 'react-native';

import { colors } from '@/theme/tokens';

import type { Icon } from './icons';

export interface StatChipProps {
  icon: Icon;
  text: string;
  /** Read instead of the text, for example "Rating 4.5 of 5". */
  label?: string;
}

const ICON_SIZE = 18;

export function StatChip({ icon: IconComponent, text, label }: StatChipProps) {
  return (
    <View accessible accessibilityLabel={label ?? text} className="flex-row items-center gap-2">
      <View className="h-9 w-9 items-center justify-center rounded-pill bg-primary-container">
        <IconComponent color={colors['on-primary-container']} size={ICON_SIZE} />
      </View>
      <Text className="shrink font-medium text-caption text-on-surface">{text}</Text>
    </View>
  );
}
