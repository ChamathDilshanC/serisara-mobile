/**
 * @file ListRow.tsx
 * @description Row of a list with an icon, two lines of text and an arrow.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module components/ui/ListRow
 */
import { Pressable, Text, View } from 'react-native';

import { colors } from '@/theme/tokens';

import { ForwardIcon, type Icon } from './icons';

interface ListRowProps {
  icon: Icon;
  title: string;
  details?: string;
  onPress: () => void;
}

const ICON_SIZE = 22;

export function ListRow({ icon: IconComponent, title, details, onPress }: ListRowProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[title, details].filter(Boolean).join(', ')}
      onPress={onPress}
      className="min-h-[76px] flex-row items-center gap-4 rounded-panel bg-surface-soft px-4 py-3 active:opacity-70"
    >
      <IconComponent color={colors.ink} size={ICON_SIZE} />
      <View className="flex-1">
        <Text numberOfLines={2} className="font-label text-label text-ink">
          {title}
        </Text>
        {details ? <Text className="font-medium text-caption text-muted">{details}</Text> : null}
      </View>
      <ForwardIcon color={colors.muted} size={ICON_SIZE} />
    </Pressable>
  );
}
