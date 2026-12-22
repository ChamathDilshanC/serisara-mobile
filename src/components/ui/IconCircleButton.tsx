/**
 * @file IconCircleButton.tsx
 * @description Round icon button of 44 points, on photos or on white.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-22
 * @module components/ui/IconCircleButton
 */
import { Pressable } from 'react-native';

import { colors } from '@/theme/tokens';

import type { Icon } from './icons';

interface IconCircleButtonProps {
  icon: Icon;
  /** Read by screen readers. Says what a tap does. */
  label: string;
  onPress: () => void;
  /** `glass` on photos, `plain` on the light backgrounds, `sky` on the skies of the weather. */
  tone?: 'glass' | 'plain' | 'sky';
  /** Makes the button a toggle. The icon is filled while it is true. */
  isOn?: boolean;
  isDisabled?: boolean;
}

const ICON_SIZE = 22;

const TONES = {
  glass: 'bg-glass-button',
  plain: 'border border-glass-edge bg-glass-light',
  sky: 'border border-glass-sky-edge bg-glass-sky',
};

export function IconCircleButton({
  icon: IconComponent,
  label,
  onPress,
  tone = 'glass',
  isOn,
  isDisabled = false,
}: IconCircleButtonProps) {
  const color = tone === 'plain' ? (isOn ? colors.accent : colors.ink) : colors['on-dark'];
  return (
    <Pressable
      accessibilityRole={isOn === undefined ? 'button' : 'switch'}
      accessibilityLabel={label}
      aria-disabled={isDisabled}
      aria-checked={isOn}
      disabled={isDisabled}
      onPress={onPress}
      className={`h-touch w-touch items-center justify-center rounded-pill active:opacity-70 ${
        TONES[tone]
      } ${isDisabled ? 'opacity-40' : ''}`}
    >
      <IconComponent color={color} fill={isOn ? color : 'transparent'} size={ICON_SIZE} />
    </Pressable>
  );
}
