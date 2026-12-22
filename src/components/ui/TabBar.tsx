/**
 * @file TabBar.tsx
 * @description Bottom tabs on a floating pill of frosted glass. The active tab is a dark pill with
 *   its icon and name in white. Knows nothing about navigation.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-22
 * @module components/ui/TabBar
 */
import { Pressable, Text, View } from 'react-native';

import { colors } from '@/theme/tokens';

import { GlassPanel } from './GlassPanel';
import type { Icon } from './icons';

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
const BOTTOM_SPACE = 8;

export function TabBar({ items, bottomInset }: TabBarProps) {
  return (
    <View className="bg-surface px-3 pt-2" style={{ paddingBottom: bottomInset + BOTTOM_SPACE }}>
      <GlassPanel tone="light" className="rounded-pill" contentClassName="p-1.5">
        <View accessibilityRole="tablist" className="flex-row">
          {items.map(({ key, label, icon: IconComponent, isActive, onPress }) => (
            <Pressable
              key={key}
              accessibilityRole="tab"
              accessibilityLabel={label}
              aria-selected={isActive}
              onPress={onPress}
              className={`min-h-[52px] flex-1 items-center justify-center gap-0.5 rounded-pill px-0.5 active:opacity-70 ${
                isActive ? 'bg-ink-strong' : ''
              }`}
            >
              <IconComponent color={isActive ? colors['on-dark'] : colors.ink} size={ICON_SIZE} />
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={MIN_LABEL_SCALE}
                maxFontSizeMultiplier={LABEL_SCALE}
                className={`font-medium text-small ${isActive ? 'text-on-dark' : 'text-ink'}`}
              >
                {label}
              </Text>
            </Pressable>
          ))}
        </View>
      </GlassPanel>
    </View>
  );
}
