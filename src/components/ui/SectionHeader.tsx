/**
 * @file SectionHeader.tsx
 * @description Title of a section with an optional action at the right.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-22
 * @module components/ui/SectionHeader
 */
import { Pressable, Text, View } from 'react-native';

interface SectionHeaderProps {
  title: string;
  action?: { label: string; onPress: () => void };
}

export function SectionHeader({ title, action }: SectionHeaderProps) {
  return (
    // The action moves to a line of its own if both do not fit, as with large Tamil texts.
    <View className="min-h-touch flex-row flex-wrap items-center gap-x-4">
      <Text accessibilityRole="header" className="shrink grow font-heading text-heading text-ink">
        {title}
      </Text>
      {action ? (
        <Pressable
          accessibilityRole="button"
          onPress={action.onPress}
          className="ml-auto min-h-touch justify-center active:opacity-70"
        >
          <Text className="font-label text-caption text-action">{action.label}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
