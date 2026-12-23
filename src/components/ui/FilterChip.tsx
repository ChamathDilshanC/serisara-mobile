/**
 * @file FilterChip.tsx
 * @description A Material 3 filter chip: outlined while it is off, tonal with a check mark while
 *   it is on. Screen readers hear it as one choice of a group.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module components/ui/FilterChip
 */
import { Text } from 'react-native';

import { colors, MAX_FONT_SCALE, ripples } from '@/theme/tokens';

import { CheckIcon, type Icon } from './icons';
import { Ripple } from './paper';

interface FilterChipProps {
  label: string;
  isSelected: boolean;
  icon?: Icon;
  /** Language of the label if it is not the app's, so that VoiceOver picks the right voice. */
  language?: string;
  onPress: () => void;
}

const ICON_SIZE = 18;

export function FilterChip({
  label,
  isSelected,
  icon: IconComponent,
  language,
  onPress,
}: FilterChipProps) {
  // A selected chip shows the check mark in place of its own icon, as Material 3 does.
  const LeadingIcon = isSelected ? CheckIcon : IconComponent;
  return (
    <Ripple
      accessibilityRole="radio"
      accessibilityLabel={label}
      accessibilityLanguage={language}
      aria-checked={isSelected}
      onPress={onPress}
      rippleColor={ripples['on-surface']}
      borderless
      className={`min-h-touch flex-row items-center justify-center gap-2 overflow-hidden rounded-chip border px-4 ${
        isSelected
          ? 'border-secondary-container bg-secondary-container'
          : 'border-outline-variant bg-surface-container-lowest'
      }`}
    >
      <>
        {LeadingIcon ? (
          <LeadingIcon
            color={isSelected ? colors['on-secondary-container'] : colors.primary}
            size={ICON_SIZE}
          />
        ) : null}
        <Text
          maxFontSizeMultiplier={MAX_FONT_SCALE}
          className={`font-medium text-caption ${
            isSelected ? 'text-on-secondary-container' : 'text-on-surface-variant'
          }`}
        >
          {label}
        </Text>
      </>
    </Ripple>
  );
}
