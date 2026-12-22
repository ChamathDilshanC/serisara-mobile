/**
 * @file PrimaryButton.tsx
 * @description The main action of a screen, and its quieter second form.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-22
 * @module components/ui/PrimaryButton
 */
import { ActivityIndicator, Pressable, Text } from 'react-native';

import { colors, MAX_FONT_SCALE } from '@/theme/tokens';

import type { Icon } from './icons';

interface PrimaryButtonProps {
  label: string;
  onPress: () => void;
  icon?: Icon;
  /**
   * `secondary` is outlined, for the less important of two actions. `danger` is red, for the step
   * that deletes something for good.
   */
  variant?: keyof typeof LOOKS;
  /** Shows progress and blocks further taps. */
  isBusy?: boolean;
  isDisabled?: boolean;
}

const ICON_SIZE = 22;

const LOOKS = {
  primary: { box: 'bg-ink-strong', text: 'text-on-dark', color: colors['on-dark'] },
  secondary: { box: 'border border-line bg-surface', text: 'text-ink', color: colors.ink },
  danger: { box: 'bg-danger', text: 'text-on-dark', color: colors['on-dark'] },
};

export function PrimaryButton({
  label,
  onPress,
  icon: IconComponent,
  variant = 'primary',
  isBusy = false,
  isDisabled = false,
}: PrimaryButtonProps) {
  const { box, text, color } = LOOKS[variant];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      aria-disabled={isDisabled || isBusy}
      aria-busy={isBusy}
      disabled={isDisabled || isBusy}
      onPress={onPress}
      className={`min-h-[56px] flex-row items-center justify-center gap-3 rounded-pill px-6 active:opacity-80 ${box} ${isDisabled ? 'opacity-40' : ''}`}
    >
      <Text
        maxFontSizeMultiplier={MAX_FONT_SCALE}
        className={`shrink font-label text-label ${text}`}
      >
        {label}
      </Text>
      {isBusy ? <ActivityIndicator color={color} /> : null}
      {IconComponent && !isBusy ? <IconComponent color={color} size={ICON_SIZE} /> : null}
    </Pressable>
  );
}
