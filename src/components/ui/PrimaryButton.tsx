/**
 * @file PrimaryButton.tsx
 * @description The main action of a screen, and its quieter second form.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module components/ui/PrimaryButton
 */
import { ActivityIndicator, Pressable, Text } from 'react-native';

import { colors, MAX_FONT_SCALE } from '@/theme/tokens';

import type { Icon } from './icons';

interface PrimaryButtonProps {
  label: string;
  onPress: () => void;
  icon?: Icon;
  /** `secondary` is outlined, for the less important of two actions. */
  variant?: 'primary' | 'secondary';
  /** Shows progress and blocks further taps. */
  isBusy?: boolean;
  isDisabled?: boolean;
}

const ICON_SIZE = 22;

export function PrimaryButton({
  label,
  onPress,
  icon: IconComponent,
  variant = 'primary',
  isBusy = false,
  isDisabled = false,
}: PrimaryButtonProps) {
  const isPrimary = variant === 'primary';
  const color = isPrimary ? colors['on-dark'] : colors.ink;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: isDisabled || isBusy, busy: isBusy }}
      disabled={isDisabled || isBusy}
      onPress={onPress}
      className={`min-h-[60px] flex-row items-center justify-center gap-4 rounded-chip px-6 active:opacity-80 ${
        isPrimary ? 'bg-ink-strong' : 'border border-line bg-surface'
      } ${isDisabled ? 'opacity-40' : ''}`}
    >
      <Text
        maxFontSizeMultiplier={MAX_FONT_SCALE}
        className={`shrink font-label text-label ${isPrimary ? 'text-on-dark' : 'text-ink'}`}
      >
        {label}
      </Text>
      {isBusy ? <ActivityIndicator color={color} /> : null}
      {IconComponent && !isBusy ? <IconComponent color={color} size={ICON_SIZE} /> : null}
    </Pressable>
  );
}
