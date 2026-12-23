/**
 * @file PlaceRow.tsx
 * @description Compact line of a place for lists.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module components/ui/PlaceRow
 */
import { memo } from 'react';
import { Text, View } from 'react-native';

import { colors, MAX_FONT_SCALE, ripples } from '@/theme/tokens';

import { StarIcon } from './icons';
import { Ripple } from './paper';
import { Photo } from './Photo';

interface PlaceRowProps {
  id: string;
  name: string;
  /** Second line, for example district and distance. */
  details: string;
  photoUrl: string | null;
  rating: number | null;
  ratingLabel?: string;
  onOpen: (id: string) => void;
}

const STAR_SIZE = 16;

export const PlaceRow = memo(function PlaceRow({
  id,
  name,
  details,
  photoUrl,
  rating,
  ratingLabel,
  onOpen,
}: PlaceRowProps) {
  return (
    <Ripple
      accessibilityRole="button"
      accessibilityLabel={[name, details, ratingLabel].filter(Boolean).join(', ')}
      onPress={() => onOpen(id)}
      rippleColor={ripples['on-surface']}
      borderless
      className="overflow-hidden rounded-panel py-2"
    >
      <View className="flex-row items-center gap-4">
        <View className="h-16 w-16 overflow-hidden rounded-panel bg-surface-container-highest">
          <Photo url={photoUrl} />
        </View>
        <View className="flex-1">
          <Text numberOfLines={2} className="font-label text-label text-on-surface">
            {name}
          </Text>
          <Text numberOfLines={1} className="font-medium text-caption text-on-surface-variant">
            {details}
          </Text>
        </View>
        {rating === null ? null : (
          <View className="flex-row items-center gap-1">
            <StarIcon color={colors['on-surface-variant']} size={STAR_SIZE} />
            <Text
              maxFontSizeMultiplier={MAX_FONT_SCALE}
              className="font-medium text-caption text-on-surface-variant"
            >
              {rating.toFixed(1)}
            </Text>
          </View>
        )}
      </View>
    </Ripple>
  );
});
