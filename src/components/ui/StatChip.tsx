/**
 * @file StatChip.tsx
 * @description One fact with an icon. Takes any icon and text, so a new kind of fact, such as the
 *   weather, needs no change here.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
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
      <View className="h-[34px] w-[34px] items-center justify-center rounded-tile bg-surface-soft">
        <IconComponent color={colors.ink} size={ICON_SIZE} />
      </View>
      <Text className="font-medium text-body text-muted">{text}</Text>
    </View>
  );
}
