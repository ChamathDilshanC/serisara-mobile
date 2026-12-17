/**
 * @file SectionHeader.tsx
 * @description Title of a section with an optional action at the right.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module components/ui/SectionHeader
 */
import { Pressable, Text, View } from 'react-native';

interface SectionHeaderProps {
  title: string;
  action?: { label: string; onPress: () => void };
}

export function SectionHeader({ title, action }: SectionHeaderProps) {
  return (
    <View className="min-h-touch flex-row items-center justify-between gap-4">
      <Text accessibilityRole="header" className="flex-1 font-title text-heading text-ink">
        {title}
      </Text>
      {action ? (
        <Pressable
          accessibilityRole="button"
          onPress={action.onPress}
          className="min-h-touch justify-center active:opacity-70"
        >
          <Text className="font-label text-label text-muted">{action.label}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
