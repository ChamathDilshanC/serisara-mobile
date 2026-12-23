/**
 * @file Avatar.tsx
 * @description Round photo of the user, their initials, or a neutral symbol. Opens something when
 *   tapped.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module components/ui/Avatar
 */
import { Text } from 'react-native';

import { colors, MAX_FONT_SCALE, ripples } from '@/theme/tokens';

import { ProfileIcon } from './icons';
import { Ripple } from './paper';
import { Photo } from './Photo';

interface AvatarProps {
  name: string | null;
  photoUrl: string | null;
  label: string;
  onPress: () => void;
}

const ICON_SIZE = 24;

/** The first letters of the first and the last word. */
function initialsOf(name: string) {
  const words = name.trim().split(/\s+/);
  const ends = words.length > 1 ? [words[0], words.at(-1)] : words;
  // Array.from keeps characters together that need two code units.
  return ends
    .map((word) => Array.from(word ?? '')[0] ?? '')
    .join('')
    .toUpperCase();
}

export function Avatar({ name, photoUrl, label, onPress }: AvatarProps) {
  const initials = initialsOf(name ?? '');
  return (
    <Ripple
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      rippleColor={ripples['on-surface']}
      borderless
      className="h-touch w-touch items-center justify-center overflow-hidden rounded-pill bg-primary-container"
    >
      <>
        {photoUrl ? (
          <Photo url={photoUrl} />
        ) : initials ? (
          <Text
            maxFontSizeMultiplier={MAX_FONT_SCALE}
            className="font-label text-label text-on-primary-container"
          >
            {initials}
          </Text>
        ) : (
          <ProfileIcon color={colors['on-primary-container']} size={ICON_SIZE} />
        )}
      </>
    </Ripple>
  );
}
