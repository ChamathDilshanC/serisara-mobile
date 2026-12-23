/**
 * @file PlaceHero.tsx
 * @description The photos of a place across the whole width with the credit of the one in view,
 *   and below them, on a sheet that rises over them, the name, the district and the distance
 *   from the user.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module features/place/PlaceHero
 */
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { ScrollView, Text, useWindowDimensions, View } from 'react-native';

import { PhotoCredit } from '@/components/PhotoCredit';
import { Panel, Photo, PinIcon } from '@/components/ui';
import { distanceBetween, type Position } from '@/lib/geo';
import { formatDistance } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { colors, MAX_FONT_SCALE, photoShade } from '@/theme/tokens';

import type { Place } from './queries';

interface PlaceHeroProps {
  place: Place;
  /** Null if the user's position is unknown. No distance is shown then. */
  from: Position | null;
}

/** The photo covers a little less than half of the window, never less than 320 points. */
const HEIGHT_OF_WINDOW = 0.46;
const MIN_HEIGHT = 320;
const PIN_SIZE = 16;
const SHADE_HEIGHT = 128;

export function PlaceHero({ place, from }: PlaceHeroProps) {
  const { t } = useTranslation();
  const window = useWindowDimensions();
  const [page, setPage] = useState(0);
  const { width } = window;
  const height = Math.max(MIN_HEIGHT, window.height * HEIGHT_OF_WINDOW);
  const distance = from ? formatDistance(distanceBetween(from, place), t) : null;
  const photo = place.photos[page];
  return (
    <View>
      <View style={{ width, height }}>
        {place.photos.length < 2 ? (
          <Photo url={place.photos[0]?.url} />
        ) : (
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={({ nativeEvent }) =>
              setPage(Math.round(nativeEvent.contentOffset.x / width))
            }
          >
            {place.photos.map((photo) => (
              <View key={photo.url} style={{ width, height }}>
                <Photo url={photo.url} />
              </View>
            ))}
          </ScrollView>
        )}
        {/* Keeps the buttons at the top readable on bright photos. */}
        <LinearGradient
          aria-hidden
          pointerEvents="none"
          colors={photoShade}
          style={{ position: 'absolute', left: 0, right: 0, top: 0, height: SHADE_HEIGHT }}
        />
        {/* Author and licence, as the licences of Wikimedia Commons ask. */}
        {photo?.credit ? (
          <View className="absolute bottom-11 left-4 right-4 items-end">
            <Panel className="rounded-pill" contentClassName="px-3 py-1">
              <PhotoCredit photo={photo} />
            </Panel>
          </View>
        ) : null}
      </View>
      {/* The sheet of the details rises over the photo. */}
      <View className="-mt-7 gap-1 rounded-t-sheet bg-surface-container-lowest px-screen pt-6">
        <Text
          accessibilityRole="header"
          maxFontSizeMultiplier={MAX_FONT_SCALE}
          className="font-title text-title text-on-surface"
        >
          {place.name}
        </Text>
        <View className="flex-row flex-wrap items-center gap-x-4 gap-y-1">
          {place.district ? (
            <View className="flex-row items-center gap-1.5">
              <PinIcon color={colors.primary} size={PIN_SIZE} />
              <Text className="font-medium text-caption text-on-surface-variant">
                {place.district}
              </Text>
            </View>
          ) : null}
          {distance ? (
            <Text className="font-medium text-caption text-on-surface-variant">
              {t('place.distanceLabel', { distance })}
            </Text>
          ) : null}
        </View>
      </View>
    </View>
  );
}
