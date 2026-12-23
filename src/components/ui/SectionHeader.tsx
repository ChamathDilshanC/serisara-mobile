/**
 * @file SectionHeader.tsx
 * @description Title of a section with an optional action at the right.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module components/ui/SectionHeader
 */
import { Text, View } from 'react-native';

import { ripples } from '@/theme/tokens';

import { Ripple } from './paper';

interface SectionHeaderProps {
  title: string;
  action?: { label: string; onPress: () => void };
}

export function SectionHeader({ title, action }: SectionHeaderProps) {
  return (
    // The action moves to a line of its own if both do not fit, as with large Tamil texts.
    <View className="min-h-touch flex-row flex-wrap items-center gap-x-4">
      <Text
        accessibilityRole="header"
        className="shrink grow font-heading text-heading text-on-surface"
      >
        {title}
      </Text>
      {action ? (
        <Ripple
          accessibilityRole="button"
          onPress={action.onPress}
          rippleColor={ripples.primary}
          borderless
          className="ml-auto min-h-touch justify-center overflow-hidden rounded-pill px-3"
        >
          <Text className="font-label text-caption text-primary">{action.label}</Text>
        </Ripple>
      ) : null}
    </View>
  );
}
