/**
 * @file ToggleRow.tsx
 * @description A switch with its name and an explanation. The whole row can be tapped.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module components/ui/ToggleRow
 */
import { Pressable, Switch, Text, View } from 'react-native';

import { colors } from '@/theme/tokens';

interface ToggleRowProps {
  title: string;
  text: string;
  isOn: boolean;
  onChange: (isOn: boolean) => void;
}

export function ToggleRow({ title, text, isOn, onChange }: ToggleRowProps) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={title}
      accessibilityHint={text}
      accessibilityState={{ checked: isOn }}
      onPress={() => onChange(!isOn)}
      className="min-h-touch flex-row items-center gap-4"
    >
      <View className="flex-1">
        <Text className="font-label text-label text-ink">{title}</Text>
        <Text className="font-medium text-caption text-muted">{text}</Text>
      </View>
      {/* Only shows the state. The row around it does the work and is read aloud. */}
      <View pointerEvents="none" aria-hidden>
        <Switch
          accessible={false}
          value={isOn}
          trackColor={{ true: colors.ink, false: colors.line }}
          thumbColor={colors.surface}
        />
      </View>
    </Pressable>
  );
}
