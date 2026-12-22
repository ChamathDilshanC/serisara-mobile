/**
 * @file TextTabs.tsx
 * @description Tabs made of words: the active one large and dark, the others grey.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module components/ui/TextTabs
 */
import { Pressable, Text, View } from 'react-native';

import { MAX_FONT_SCALE } from '@/theme/tokens';

interface TextTabsProps<Key extends string> {
  tabs: { key: Key; label: string }[];
  value: Key;
  onChange: (key: Key) => void;
}

export function TextTabs<Key extends string>({ tabs, value, onChange }: TextTabsProps<Key>) {
  return (
    <View accessibilityRole="tablist" className="flex-row flex-wrap items-center gap-x-8">
      {tabs.map(({ key, label }) => (
        <Pressable
          key={key}
          accessibilityRole="tab"
          accessibilityLabel={label}
          aria-selected={key === value}
          onPress={() => onChange(key)}
          className="min-h-touch min-w-touch justify-center active:opacity-70"
        >
          <Text
            maxFontSizeMultiplier={MAX_FONT_SCALE}
            className={
              key === value
                ? 'font-heading text-heading text-ink-strong'
                : 'font-label text-label text-muted'
            }
          >
            {label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
