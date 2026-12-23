/**
 * @file IconCircleButton.tsx
 * @description Round icon button of 44 points, on photos or on white.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module components/ui/IconCircleButton
 */
import { colors, ripples } from '@/theme/tokens';

import type { Icon } from './icons';
import { Ripple } from './paper';

interface IconCircleButtonProps {
  icon: Icon;
  /** Read by screen readers. Says what a tap does. */
  label: string;
  onPress: () => void;
  /**
   * `glass` on photos, `plain` (a tonal Material 3 icon button) on the surfaces, `sky` on the
   * colours of the weather.
   */
  tone?: 'glass' | 'plain' | 'sky';
  /** Makes the button a toggle. The icon is filled while it is true. */
  isOn?: boolean;
  isDisabled?: boolean;
}

const ICON_SIZE = 22;

const TONES = {
  glass: 'bg-photo-button',
  plain: 'bg-surface-container-high',
  sky: 'border border-sky-outline bg-sky-container',
};

export function IconCircleButton({
  icon: IconComponent,
  label,
  onPress,
  tone = 'glass',
  isOn,
  isDisabled = false,
}: IconCircleButtonProps) {
  const color = tone === 'plain' ? (isOn ? colors.stop : colors['on-surface']) : colors['on-dark'];
  return (
    <Ripple
      accessibilityRole={isOn === undefined ? 'button' : 'switch'}
      accessibilityLabel={label}
      aria-disabled={isDisabled}
      aria-checked={isOn}
      disabled={isDisabled}
      onPress={onPress}
      rippleColor={tone === 'plain' ? ripples['on-surface'] : ripples['on-dark']}
      borderless
      className={`h-touch w-touch items-center justify-center overflow-hidden rounded-pill ${
        TONES[tone]
      } ${isDisabled ? 'opacity-40' : ''}`}
    >
      <IconComponent color={color} fill={isOn ? color : 'transparent'} size={ICON_SIZE} />
    </Ripple>
  );
}
