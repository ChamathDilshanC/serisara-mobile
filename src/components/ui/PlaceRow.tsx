/**
 * @file PlaceRow.tsx
 * @description Compact line of a place for lists.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module components/ui/PlaceRow
 */
import { memo } from 'react';
import { Pressable, Text, View } from 'react-native';

import { colors, MAX_FONT_SCALE } from '@/theme/tokens';

import { StarIcon } from './icons';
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
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[name, details, ratingLabel].filter(Boolean).join(', ')}
      onPress={() => onOpen(id)}
      className="flex-row items-center gap-4 py-2 active:opacity-70"
    >
      <View className="h-16 w-16 overflow-hidden rounded-panel">
        <Photo url={photoUrl} />
      </View>
      <View className="flex-1">
        <Text numberOfLines={1} className="font-label text-label text-ink">
          {name}
        </Text>
        <Text numberOfLines={1} className="font-medium text-caption text-muted">
          {details}
        </Text>
      </View>
      {rating === null ? null : (
        <View className="flex-row items-center gap-1">
          <StarIcon color={colors.muted} size={STAR_SIZE} />
          <Text
            maxFontSizeMultiplier={MAX_FONT_SCALE}
            className="font-medium text-caption text-muted"
          >
            {rating.toFixed(1)}
          </Text>
        </View>
      )}
    </Pressable>
  );
});
