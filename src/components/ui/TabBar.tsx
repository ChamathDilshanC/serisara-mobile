/**
 * @file TabBar.tsx
 * @description The navigation bar of Material 3 at the bottom: a surface container with an icon
 *   and a name per tab; the active icon sits in a tonal pill. Knows nothing about navigation.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module components/ui/TabBar
 */
import { Text, View } from 'react-native';

import { colors, ripples } from '@/theme/tokens';

import type { Icon } from './icons';
import { Ripple } from './paper';

export interface TabBarItem {
  key: string;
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

const ICON_SIZE = 22;
/**
 * Names stay on one line. The longest Tamil names are about 80 px wide at the small size, so the
 * bar keeps its side padding small and they shrink to about 80 % on a 375 px wide phone.
 */
const MIN_LABEL_SCALE = 0.75;
const LABEL_SCALE = 1.15;
const BOTTOM_SPACE = 12;

export function TabBar({ items, bottomInset }: TabBarProps) {
  return (
    <View
      accessibilityRole="tablist"
      className="flex-row bg-surface-container px-1 pt-3"
      style={{ paddingBottom: bottomInset + BOTTOM_SPACE }}
    >
      {items.map(({ key, label, icon: IconComponent, isActive, onPress }) => (
        <Ripple
          key={key}
          accessibilityRole="tab"
          accessibilityLabel={label}
          aria-selected={isActive}
          onPress={onPress}
          rippleColor={ripples['on-surface']}
          borderless
          className="min-h-[56px] flex-1 items-center justify-start overflow-hidden rounded-panel"
        >
          <View className="items-center gap-1">
            <View
              className={`h-8 w-16 items-center justify-center rounded-pill ${
                isActive ? 'bg-secondary-container' : ''
              }`}
            >
              <IconComponent
                color={isActive ? colors['on-secondary-container'] : colors['on-surface-variant']}
                size={ICON_SIZE}
              />
            </View>
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={MIN_LABEL_SCALE}
              maxFontSizeMultiplier={LABEL_SCALE}
              className={`text-small ${
                isActive ? 'font-label text-on-surface' : 'font-medium text-on-surface-variant'
              }`}
            >
              {label}
            </Text>
          </View>
        </Ripple>
      ))}
    </View>
  );
}
