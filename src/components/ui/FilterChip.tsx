/**
 * @file FilterChip.tsx
 * @description One choice of a row. Put the chips into a view with the role radiogroup.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-21
 * @module components/ui/FilterChip
 */
import { Pressable, Text } from 'react-native';

import { colors, MAX_FONT_SCALE, shadow } from '@/theme/tokens';

import type { Icon } from './icons';

interface FilterChipProps {
  label: string;
  isSelected: boolean;
  icon?: Icon;
  /** Language of the label if it is not the app's, so that VoiceOver picks the right voice. */
  language?: string;
  onPress: () => void;
}

const ICON_SIZE = 20;

export function FilterChip({
  label,
  isSelected,
  icon: IconComponent,
  language,
  onPress,
}: FilterChipProps) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={label}
      accessibilityLanguage={language}
      aria-checked={isSelected}
      onPress={onPress}
      style={isSelected ? shadow : undefined}
      className={`h-[54px] flex-row items-center justify-center gap-2 rounded-chip px-6 active:opacity-80 ${
        isSelected ? 'bg-ink' : 'bg-surface-soft'
      }`}
    >
      {IconComponent ? (
        <IconComponent color={isSelected ? colors['on-dark'] : colors.muted} size={ICON_SIZE} />
      ) : null}
      <Text
        maxFontSizeMultiplier={MAX_FONT_SCALE}
        className={`font-label text-label ${isSelected ? 'text-on-dark' : 'text-muted'}`}
      >
        {label}
      </Text>
    </Pressable>
  );
}
