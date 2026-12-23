/**
 * @file TextTabs.tsx
 * @description Primary tabs of Material 3: labels in a row, the active one in the primary colour with an
 *   indicator below it.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module components/ui/TextTabs
 */
import { Text, View } from 'react-native';

import { MAX_FONT_SCALE, ripples } from '@/theme/tokens';

import { Ripple } from './paper';

interface TextTabsProps<Key extends string> {
  tabs: { key: Key; label: string }[];
  value: Key;
  onChange: (key: Key) => void;
}

export function TextTabs<Key extends string>({ tabs, value, onChange }: TextTabsProps<Key>) {
  return (
    <View
      accessibilityRole="tablist"
      className="flex-row flex-wrap border-b border-outline-variant"
    >
      {tabs.map(({ key, label }) => (
        <Ripple
          key={key}
          accessibilityRole="tab"
          accessibilityLabel={label}
          aria-selected={key === value}
          onPress={() => onChange(key)}
          rippleColor={ripples['on-surface']}
          className="min-h-[48px] min-w-touch justify-center px-4"
        >
          <View className="items-center">
            <Text
              maxFontSizeMultiplier={MAX_FONT_SCALE}
              className={`font-label text-label ${
                key === value ? 'text-primary' : 'text-on-surface-variant'
              }`}
            >
              {label}
            </Text>
            {/* The indicator of the primary tabs of Material 3, under the active label only. */}
            <View
              aria-hidden
              className={`absolute -bottom-3 h-[3px] w-full rounded-t-tile ${
                key === value ? 'bg-primary' : ''
              }`}
            />
          </View>
        </Ripple>
      ))}
    </View>
  );
}
