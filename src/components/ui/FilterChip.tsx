/**
 * @file FilterChip.tsx
 * @description One choice of a row. Put the chips into a view with the role radiogroup.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module components/ui/FilterChip
 */
import { Pressable, Text } from 'react-native';

import { MAX_FONT_SCALE, shadow } from '@/theme/tokens';

interface FilterChipProps {
  label: string;
  isSelected: boolean;
  /** Language of the label if it is not the app's, so that VoiceOver picks the right voice. */
  language?: string;
  onPress: () => void;
}

export function FilterChip({ label, isSelected, language, onPress }: FilterChipProps) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={label}
      accessibilityLanguage={language}
      aria-checked={isSelected}
      onPress={onPress}
      style={isSelected ? shadow : undefined}
      className={`h-[54px] items-center justify-center rounded-chip px-6 active:opacity-80 ${
        isSelected ? 'bg-ink' : 'bg-surface-soft'
      }`}
    >
      <Text
        maxFontSizeMultiplier={MAX_FONT_SCALE}
        className={`font-label text-label ${isSelected ? 'text-on-dark' : 'text-muted'}`}
      >
        {label}
      </Text>
    </Pressable>
  );
}
