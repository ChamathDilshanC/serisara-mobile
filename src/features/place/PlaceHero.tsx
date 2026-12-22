/**
 * @file PlaceHero.tsx
 * @description Large photo card with the name, the district and the distance from the user.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module features/place/PlaceHero
 */
import { useState } from 'react';
import { ScrollView, Text, useWindowDimensions, View } from 'react-native';

import { GlassPanel, Photo, PinIcon } from '@/components/ui';
import { distanceBetween, type Position } from '@/lib/geo';
import { formatDistance } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { colors, MAX_FONT_SCALE, SCREEN_MARGIN, shadow } from '@/theme/tokens';

import type { Place } from './queries';

interface PlaceHeroProps {
  place: Place;
  /** Null if the user's position is unknown. No distance is shown then. */
  from: Position | null;
}

/** Proportions of the reference design, limited so that the text below stays visible. */
const HEIGHT_OF_WIDTH = 1.23;
const HEIGHT_OF_WINDOW = 0.52;
const MIN_HEIGHT = 320;
const MAX_WIDTH = 560;
const PIN_SIZE = 20;

export function PlaceHero({ place, from }: PlaceHeroProps) {
  const { t } = useTranslation();
  const window = useWindowDimensions();
  const [page, setPage] = useState(0);
  const width = Math.min(window.width - 2 * SCREEN_MARGIN, MAX_WIDTH);
  const height = Math.max(
    MIN_HEIGHT,
    Math.min(width * HEIGHT_OF_WIDTH, window.height * HEIGHT_OF_WINDOW),
  );
  const distance = from ? formatDistance(distanceBetween(from, place), t) : null;
  const credit = place.photos[page]?.credit;
  return (
    <View className="items-center">
      <View className="rounded-card bg-surface" style={[shadow, { width, height }]}>
        <View className="flex-1 overflow-hidden rounded-card">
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
          <GlassPanel className="absolute inset-x-5 bottom-7">
            <View className="flex-row items-end justify-between gap-4">
              <View className="flex-1 gap-1">
                <Text
                  accessibilityRole="header"
                  numberOfLines={2}
                  maxFontSizeMultiplier={MAX_FONT_SCALE}
                  className="font-heading text-heading text-on-dark"
                >
                  {place.name}
                </Text>
                {place.district ? (
                  <View className="flex-row items-center gap-2">
                    <PinIcon color={colors['on-dark-muted']} size={PIN_SIZE} />
                    <Text
                      maxFontSizeMultiplier={MAX_FONT_SCALE}
                      className="shrink font-body text-body text-on-dark-muted"
                    >
                      {place.district}
                    </Text>
                  </View>
                ) : null}
              </View>
              {distance ? (
                <View
                  accessible
                  accessibilityLabel={t('place.distanceLabel', { distance })}
                  className="items-end gap-1"
                >
                  <Text
                    maxFontSizeMultiplier={MAX_FONT_SCALE}
                    className="font-medium text-caption text-on-dark-muted"
                  >
                    {t('place.distance')}
                  </Text>
                  <Text
                    maxFontSizeMultiplier={MAX_FONT_SCALE}
                    className="font-heading text-heading text-on-dark"
                  >
                    {distance}
                  </Text>
                </View>
              ) : null}
            </View>
          </GlassPanel>
        </View>
      </View>
      {credit ? (
        <Text className="mt-3 font-medium text-caption text-muted">
          {t('place.photoCredit', { name: credit })}
        </Text>
      ) : null}
    </View>
  );
}
