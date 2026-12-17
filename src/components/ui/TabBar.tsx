/**
 * @file TabBar.tsx
 * @description Bottom tabs: icons only, the active one filled with a red dot below. Knows nothing
 *   about navigation.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module components/ui/TabBar
 */
import { Pressable, View } from 'react-native';

import { colors } from '@/theme/tokens';

import type { Icon } from './icons';

export interface TabBarItem {
  key: string;
  /** Not visible, read by screen readers. */
  label: string;
  icon: Icon;
  isActive: boolean;
  onPress: () => void;
}

interface TabBarProps {
  items: TabBarItem[];
  /** Height of the system's own bar below. */
  bottomInset: number;
}

const ICON_SIZE = 26;

export function TabBar({ items, bottomInset }: TabBarProps) {
  return (
    <View
      accessibilityRole="tablist"
      className="flex-row justify-around bg-surface px-4 pt-2"
      style={{ paddingBottom: bottomInset }}
    >
      {items.map(({ key, label, icon: IconComponent, isActive, onPress }) => (
        <Pressable
          key={key}
          accessibilityRole="tab"
          accessibilityLabel={label}
          accessibilityState={{ selected: isActive }}
          onPress={onPress}
          className="h-[60px] w-16 items-center justify-center gap-2 active:opacity-70"
        >
          <IconComponent
            color={isActive ? colors.ink : colors.muted}
            fill={isActive ? colors.ink : 'transparent'}
            size={ICON_SIZE}
          />
          <View className={`h-2 w-2 rounded-pill ${isActive ? 'bg-accent' : 'bg-transparent'}`} />
        </Pressable>
      ))}
    </View>
  );
}
