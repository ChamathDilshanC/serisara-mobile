/**
 * @file IconCircleButton.tsx
 * @description Round icon button of 44 points, on photos or on white.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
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
  /** `glass` on photos, `plain` on white. */
  tone?: 'glass' | 'plain';
  /** Makes the button a toggle. The icon is filled while it is true. */
  isOn?: boolean;
  isDisabled?: boolean;
}

const ICON_SIZE = 22;

export function IconCircleButton({
  icon: IconComponent,
  label,
  onPress,
  tone = 'glass',
  isOn,
  isDisabled = false,
}: IconCircleButtonProps) {
  const color = tone === 'glass' ? colors['on-dark'] : isOn ? colors.accent : colors.ink;
  return (
    <Pressable
      accessibilityRole={isOn === undefined ? 'button' : 'switch'}
      accessibilityLabel={label}
      accessibilityState={{ disabled: isDisabled, checked: isOn }}
      disabled={isDisabled}
      onPress={onPress}
      className={`h-touch w-touch items-center justify-center rounded-pill active:opacity-70 ${
        tone === 'glass' ? 'bg-glass-button' : 'bg-surface-soft'
      } ${isDisabled ? 'opacity-40' : ''}`}
    >
      <IconComponent color={color} fill={isOn ? color : 'transparent'} size={ICON_SIZE} />
    </Pressable>
  );
}
