/**
 * @file ListRow.tsx
 * @description Row of a list with an icon, two lines of text and an arrow.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module components/ui/ListRow
 */
import { Text, View } from 'react-native';

import { colors, ripples } from '@/theme/tokens';

import { ForwardIcon, type Icon } from './icons';
import { Ripple } from './paper';

interface ListRowProps {
  icon: Icon;
  title: string;
  details?: string;
  onPress: () => void;
}

const ICON_SIZE = 22;

export function ListRow({ icon: IconComponent, title, details, onPress }: ListRowProps) {
  return (
    <Ripple
      accessibilityRole="button"
      accessibilityLabel={[title, details].filter(Boolean).join(', ')}
      onPress={onPress}
      rippleColor={ripples['on-surface']}
      borderless
      className="min-h-[72px] overflow-hidden rounded-card bg-surface-container-low px-4 py-3"
    >
      <View className="flex-row items-center gap-4">
        <View className="h-11 w-11 items-center justify-center rounded-pill bg-primary-container">
          <IconComponent color={colors['on-primary-container']} size={ICON_SIZE} />
        </View>
        <View className="flex-1">
          <Text numberOfLines={2} className="font-label text-label text-on-surface">
            {title}
          </Text>
          {details ? (
            <Text className="font-medium text-caption text-on-surface-variant">{details}</Text>
          ) : null}
        </View>
        <ForwardIcon color={colors['on-surface-variant']} size={ICON_SIZE} />
      </View>
    </Ripple>
  );
}
