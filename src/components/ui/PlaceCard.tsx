/**
 * @file PlaceCard.tsx
 * @description Tall photo card of a place with a heart and a glass panel.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module components/ui/PlaceCard
 */
import { memo } from 'react';
import { Pressable, Text, View } from 'react-native';

import { colors, MAX_FONT_SCALE, shadow } from '@/theme/tokens';

import { GlassPanel } from './GlassPanel';
import { IconCircleButton } from './IconCircleButton';
import { HeartIcon, PinIcon, StarIcon } from './icons';
import { Photo } from './Photo';

export interface PlaceCardProps {
  /** Returned by the callbacks, so that a list can share them between its cards. */
  id: string;
  name: string;
  district: string | null;
  photoUrl: string | null;
  /** Null for a place without reviews. No rating is shown then. */
  rating: number | null;
  /** The rating in words, for screen readers. */
  ratingLabel?: string;
  width: number;
  height: number;
  isSaved: boolean;
  saveLabel: string;
  onOpen: (id: string) => void;
  onToggleSaved: (id: string) => void;
}

const SMALL_ICON = 16;

export const PlaceCard = memo(function PlaceCard({
  id,
  name,
  district,
  photoUrl,
  rating,
  ratingLabel,
  width,
  height,
  isSaved,
  saveLabel,
  onOpen,
  onToggleSaved,
}: PlaceCardProps) {
  return (
    <View className="rounded-card bg-surface" style={[shadow, { width, height }]}>
      {/* The heart lies beside the card's button, not in it: nested buttons cannot be reached
          with a screen reader. */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={[name, district, ratingLabel].filter(Boolean).join(', ')}
        onPress={() => onOpen(id)}
        className="flex-1 justify-end overflow-hidden rounded-card active:opacity-90"
      >
        <Photo url={photoUrl} />
        <GlassPanel className="m-4">
          <Text
            numberOfLines={1}
            maxFontSizeMultiplier={MAX_FONT_SCALE}
            className="font-label text-label text-on-dark"
          >
            {name}
          </Text>
          <View className="mt-1 flex-row items-center gap-2">
            {district ? (
              <View className="flex-1 flex-row items-center gap-2">
                <PinIcon color={colors['on-dark-muted']} size={SMALL_ICON} />
                <Text
                  numberOfLines={1}
                  maxFontSizeMultiplier={MAX_FONT_SCALE}
                  className="flex-1 font-medium text-caption text-on-dark-muted"
                >
                  {district}
                </Text>
              </View>
            ) : null}
            {rating === null ? null : (
              <View className="flex-row items-center gap-1">
                <StarIcon color={colors['on-dark-muted']} size={SMALL_ICON} />
                <Text
                  maxFontSizeMultiplier={MAX_FONT_SCALE}
                  className="font-medium text-caption text-on-dark-muted"
                >
                  {rating.toFixed(1)}
                </Text>
              </View>
            )}
          </View>
        </GlassPanel>
      </Pressable>
      <View className="absolute right-4 top-4">
        <IconCircleButton
          icon={HeartIcon}
          label={saveLabel}
          isOn={isSaved}
          onPress={() => onToggleSaved(id)}
        />
      </View>
    </View>
  );
});
