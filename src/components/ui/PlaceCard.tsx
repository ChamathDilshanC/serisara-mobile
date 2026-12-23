/**
 * @file PlaceCard.tsx
 * @description Material 3 card of a place: its photo with a heart, then name, district and rating.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module components/ui/PlaceCard
 */
import { memo } from 'react';
import { Text, View } from 'react-native';

import { colors, MAX_FONT_SCALE, ripples, shadow } from '@/theme/tokens';

import { IconCircleButton } from './IconCircleButton';
import { HeartIcon, PinIcon, StarIcon } from './icons';
import { Ripple } from './paper';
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
    <View className="rounded-card bg-surface-container-low" style={[shadow, { width, height }]}>
      {/* The heart lies beside the card's button, not in it: nested buttons cannot be reached
          with a screen reader. */}
      <Ripple
        accessibilityRole="button"
        accessibilityLabel={[name, district, ratingLabel].filter(Boolean).join(', ')}
        onPress={() => onOpen(id)}
        rippleColor={ripples['on-surface']}
        borderless
        className="flex-1 overflow-hidden rounded-card"
      >
        <View className="flex-1">
          <View className="flex-1 overflow-hidden rounded-card">
            <Photo url={photoUrl} />
          </View>
          <View className="gap-1 px-4 pb-4 pt-3">
            <Text
              numberOfLines={1}
              maxFontSizeMultiplier={MAX_FONT_SCALE}
              className="font-heading text-label text-on-surface"
            >
              {name}
            </Text>
            <View className="flex-row items-center gap-2">
              {district ? (
                <View className="flex-1 flex-row items-center gap-1.5">
                  <PinIcon color={colors['on-surface-variant']} size={SMALL_ICON} />
                  <Text
                    numberOfLines={1}
                    maxFontSizeMultiplier={MAX_FONT_SCALE}
                    className="flex-1 font-medium text-caption text-on-surface-variant"
                  >
                    {district}
                  </Text>
                </View>
              ) : null}
              {rating === null ? null : (
                <View className="flex-row items-center gap-1 rounded-pill bg-tertiary-container px-2 py-0.5">
                  <StarIcon color={colors['on-tertiary-container']} size={SMALL_ICON} />
                  <Text
                    maxFontSizeMultiplier={MAX_FONT_SCALE}
                    className="font-label text-caption text-on-tertiary-container"
                  >
                    {rating.toFixed(1)}
                  </Text>
                </View>
              )}
            </View>
          </View>
        </View>
      </Ripple>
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
