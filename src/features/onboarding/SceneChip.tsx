/**
 * @file SceneChip.tsx
 * @description A small card of frosted glass inside a picture of the intro.
 * @author ChamathDilshanC
 * @created 2026-12-22
 * @lastModified 2026-12-22
 * @module features/onboarding/SceneChip
 */
import type { ReactNode } from 'react';
import { Animated, Text, View } from 'react-native';

import { GlassPanel, type Icon } from '@/components/ui';

import { SCENE_TEXT_SCALE } from './SceneFrame';

const TILE_ICON_SIZE = 20;

interface SceneChipProps {
  title: string;
  details?: string;
  /** A coloured tile with an icon in front. */
  tile?: { icon: Icon; background: string; color: string };
  /** Something small in front instead of a tile, an icon for example. */
  leading?: ReactNode;
  isPill?: boolean;
  isAlignedEnd?: boolean;
  /** Position in the units of the picture: `left` or `right`, and `top`. */
  position: { left?: number; right?: number; top: number };
  /** Moves the card up and down, from 0 to 1. */
  float?: Animated.Value;
  floatBy?: number;
}

export function SceneChip({
  title,
  details,
  tile,
  leading,
  isPill = false,
  isAlignedEnd = false,
  position,
  float,
  floatBy = -6,
}: SceneChipProps) {
  const translateY = float
    ? float.interpolate({ inputRange: [0, 1], outputRange: [0, floatBy] })
    : 0;
  const TileIcon = tile?.icon;
  return (
    <Animated.View style={{ position: 'absolute', ...position, transform: [{ translateY }] }}>
      <GlassPanel
        tone="light"
        className={isPill ? 'rounded-pill' : 'rounded-panel'}
        contentClassName={`flex-row items-center gap-2.5 py-2.5 ${tile ? 'pl-2.5' : 'pl-3.5'} pr-3.5`}
      >
        {tile && TileIcon ? (
          <View
            style={{ backgroundColor: tile.background }}
            className="h-9 w-9 items-center justify-center rounded-chip"
          >
            <TileIcon color={tile.color} size={TILE_ICON_SIZE} />
          </View>
        ) : null}
        {leading}
        <View className={isAlignedEnd ? 'items-end' : undefined}>
          <Text
            maxFontSizeMultiplier={SCENE_TEXT_SCALE}
            className="font-label text-small text-ink-strong"
          >
            {title}
          </Text>
          {details ? (
            <Text
              maxFontSizeMultiplier={SCENE_TEXT_SCALE}
              className="font-body text-small text-muted"
            >
              {details}
            </Text>
          ) : null}
        </View>
      </GlassPanel>
    </Animated.View>
  );
}
