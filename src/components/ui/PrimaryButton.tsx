/**
 * @file PrimaryButton.tsx
 * @description The main action of a screen, and its quieter second form: a Material 3 filled or
 *   outlined button with the ripple of React Native Paper.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module components/ui/PrimaryButton
 */
import { ActivityIndicator, Text, View } from 'react-native';

import { colors, MAX_FONT_SCALE, ripples } from '@/theme/tokens';

import type { Icon } from './icons';
import { Ripple } from './paper';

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

const ICON_SIZE = 20;

const LOOKS = {
  primary: {
    box: 'bg-primary',
    text: 'text-on-primary',
    color: colors['on-primary'],
    ripple: ripples['on-primary'],
  },
  secondary: {
    box: 'border border-outline bg-transparent',
    text: 'text-primary',
    color: colors.primary,
    ripple: ripples.primary,
  },
  danger: {
    box: 'bg-error',
    text: 'text-on-error',
    color: colors['on-error'],
    ripple: ripples['on-primary'],
  },
};

const DISABLED = {
  filled: {
    box: 'bg-surface-container-highest',
    text: 'text-outline',
    color: colors.outline,
    ripple: ripples['on-surface'],
  },
  outlined: {
    box: 'border border-outline-variant bg-transparent',
    text: 'text-outline',
    color: colors.outline,
    ripple: ripples['on-surface'],
  },
};

export function PrimaryButton({
  label,
  onPress,
  icon: IconComponent,
  variant = 'primary',
  isBusy = false,
  isDisabled = false,
}: PrimaryButtonProps) {
  // Material 3 draws a disabled button in neutral tones instead of a faded colour.
  const { box, text, color, ripple } = isDisabled
    ? DISABLED[variant === 'secondary' ? 'outlined' : 'filled']
    : LOOKS[variant];
  return (
    <Ripple
      accessibilityRole="button"
      accessibilityLabel={label}
      aria-disabled={isDisabled || isBusy}
      aria-busy={isBusy}
      disabled={isDisabled || isBusy}
      onPress={onPress}
      rippleColor={ripple}
      borderless
      className={`min-h-[52px] justify-center overflow-hidden rounded-pill px-6 ${box}`}
    >
      <View className="flex-row items-center justify-center gap-2">
        {isBusy ? <ActivityIndicator color={color} /> : null}
        {IconComponent && !isBusy ? <IconComponent color={color} size={ICON_SIZE} /> : null}
        <Text
          maxFontSizeMultiplier={MAX_FONT_SCALE}
          className={`shrink font-label text-label ${text}`}
        >
          {label}
        </Text>
      </View>
    </Ripple>
  );
}
