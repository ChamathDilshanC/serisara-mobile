/**
 * @file PlaceMarquee.tsx
 * @description Our places around the user as morph cards in a row that moves slowly by itself
 *   and starts again at the beginning without a seam. A finger, an open card or another screen
 *   stops it; reduced motion and screen readers keep it still, without the repeated cards.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module features/discover/PlaceMarquee
 */
import { useIsFocused } from 'expo-router';
import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import Animated, {
  scrollTo,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useFrameCallback,
  useSharedValue,
} from 'react-native-reanimated';

import { ApiErrorState } from '@/components/ApiErrorState';
import { PhotoCredit, useCreditLine } from '@/components/PhotoCredit';
import {
  EmptyState,
  HeartIcon,
  IconCircleButton,
  MorphCard,
  type MorphStat,
  PhotoIcon,
  Skeleton,
} from '@/components/ui';
import { useFavorites, useToggleFavorite } from '@/features/favorites';
import { usePlace } from '@/features/place';
import { formatDistance, formatDuration } from '@/lib/format';
import type { Position } from '@/lib/geo';
import { useTranslation } from '@/lib/i18n';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { useScreenReader } from '@/lib/useScreenReader';
import { SCREEN_MARGIN } from '@/theme/tokens';

import { categoryName } from './categories';
import { type DiscoverFilter, type NearbyPlace, useNearbyPlaces } from './queries';

interface PlaceMarqueeProps {
  position: Position | null;
  filter: DiscoverFilter;
  onOpen: (placeId: string) => void;
}

const GAP = 16;
const WIDTH_OF_WINDOW = 0.78;
const MAX_CARD_WIDTH = 340;
const HEIGHT_OF_WIDTH = 1.42;
/** The row shows the first of the list; "View all" leads to the rest. */
const MAX_PLACES = 12;
/** Slow enough to read a title as it passes. */
const POINTS_PER_SECOND = 26;
/** After a finger lets go, the row waits this long before it moves again. */
const RESUME_AFTER_MS = 3000;

interface MarqueeCardProps {
  place: NearbyPlace;
  /** Key of this copy of the card; the row may show a place twice. */
  slot: string;
  isOpen: boolean;
  isSaved: boolean;
  width: number;
  height: number;
  onToggle: (slot: string) => void;
  onOpen: (placeId: string) => void;
  onToggleSaved: (placeId: string) => void;
}

const MarqueeCard = memo(function MarqueeCard({
  place,
  slot,
  isOpen,
  isSaved,
  width,
  height,
  onToggle,
  onOpen,
  onToggleSaved,
}: MarqueeCardProps) {
  const { t } = useTranslation();
  // The other photos and their credits are loaded when the card opens, once.
  const { data: details } = usePlace(place.id, isOpen);
  const photos = details?.photos.length ? details.photos : place.photo ? [place.photo] : [];
  const restCredit = useCreditLine(place.photo);
  const visit = place.visit_minutes ? formatDuration(place.visit_minutes * 60, t) : null;
  const distance = formatDistance(place.distance_m, t);
  const stats: MorphStat[] = [
    {
      value: place.rating === null ? t('discover.card.newPlace') : place.rating.toFixed(1),
      label: t('discover.card.rating'),
    },
    ...(visit ? [{ value: visit, label: t('discover.card.visit') }] : []),
    { value: distance, label: t('discover.card.away') },
  ];
  const label = [
    place.name,
    place.district,
    place.rating === null ? null : t('discover.rating', { value: place.rating.toFixed(1) }),
    visit ? t('place.visitTime', { time: visit }) : null,
    t('place.distanceLabel', { distance }),
  ]
    .filter(Boolean)
    .join(', ');
  return (
    <MorphCard
      title={place.name}
      // The kind rides along with the district: a fourth stat does not fit a phone.
      subtitle={[place.district, categoryName(place.category, t)].filter(Boolean).join(' · ')}
      description={place.description}
      photoUrls={photos.map((photo) => photo.url)}
      stats={stats}
      actionLabel={t('discover.card.details')}
      onAction={() => onOpen(place.id)}
      isOpen={isOpen}
      onToggle={() => onToggle(slot)}
      accessibilityLabel={label}
      openHint={t('discover.card.open')}
      photoLabels={{
        previous: t('discover.card.previous'),
        next: t('discover.card.next'),
        page: (index, count) => t('discover.card.page', { index, count }),
      }}
      restCredit={restCredit}
      renderCredit={(index) => <PhotoCredit photo={photos[index] ?? place.photo} />}
      corner={
        <IconCircleButton
          icon={HeartIcon}
          label={t('discover.save', { name: place.name })}
          isOn={isSaved}
          onPress={() => onToggleSaved(place.id)}
        />
      }
      width={width}
      height={height}
    />
  );
});

export function PlaceMarquee({ position, filter, onOpen }: PlaceMarqueeProps) {
  const { t } = useTranslation();
  const window = useWindowDimensions();
  const favorites = useFavorites();
  const toggleFavorite = useToggleFavorite();
  const { data, error, refetch } = useNearbyPlaces(position, filter);
  const isReduced = useReducedMotion();
  const isScreenReader = useScreenReader();
  const isFocused = useIsFocused();
  // The open card belongs to a filter, so another filter starts with all cards closed.
  const [open, setOpen] = useState<{ filter: DiscoverFilter; slot: string } | null>(null);
  const openSlot = open?.filter === filter ? open.slot : null;
  const [isTouching, setIsTouching] = useState(false);
  const resumeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const width = Math.min(Math.round(window.width * WIDTH_OF_WINDOW), MAX_CARD_WIDTH);
  const height = Math.round(width * HEIGHT_OF_WIDTH);
  const places = (data ?? []).slice(0, MAX_PLACES);
  const setWidth = places.length * (width + GAP);
  // A row that fits on the screen, or that should stay still, is shown once.
  const canLoop = !isReduced && !isScreenReader && places.length > 1 && setWidth > window.width;
  const isMoving = canLoop && isFocused && openSlot === null && !isTouching;

  const scrollRef = useAnimatedRef<Animated.ScrollView>();
  const offset = useSharedValue(0);
  const moving = useSharedValue(false);
  const loopWidth = useSharedValue(setWidth);

  useEffect(() => {
    moving.set(isMoving);
    loopWidth.set(setWidth);
  }, [isMoving, loopWidth, moving, setWidth]);

  useFrameCallback((frame) => {
    if (!moving.value || loopWidth.value <= 0) return;
    const seconds = (frame.timeSincePreviousFrame ?? 16) / 1000;
    let next = offset.value + POINTS_PER_SECOND * seconds;
    // The second copy of the row looks the same as the first, so jumping back is invisible.
    if (next >= loopWidth.value) next -= loopWidth.value;
    offset.set(next);
    scrollTo(scrollRef, next, 0, false);
  });

  const onScroll = useAnimatedScrollHandler({
    onScroll: (event) => {
      offset.set(event.contentOffset.x);
    },
  });

  const pause = useCallback(() => {
    clearTimeout(resumeTimer.current);
    setIsTouching(true);
  }, []);
  const resumeLater = useCallback(() => {
    clearTimeout(resumeTimer.current);
    resumeTimer.current = setTimeout(() => setIsTouching(false), RESUME_AFTER_MS);
  }, []);
  useEffect(() => () => clearTimeout(resumeTimer.current), []);

  // Another filter starts at the beginning.
  useEffect(() => {
    offset.set(0);
    scrollRef.current?.scrollTo({ x: 0, animated: false });
  }, [filter, offset, scrollRef]);

  const toggle = useCallback(
    (slot: string) =>
      setOpen((current) =>
        current?.filter === filter && current.slot === slot ? null : { filter, slot },
      ),
    [filter],
  );

  if (data === undefined && error) return <ApiErrorState error={error} onRetry={refetch} />;
  if (data === undefined) {
    return (
      <View
        accessible
        accessibilityLabel={t('common.loading')}
        aria-busy
        className="flex-row overflow-hidden pb-8 pl-screen pt-2"
        style={{ gap: GAP }}
      >
        <Skeleton className="rounded-card" style={{ width, height }} />
        <Skeleton className="rounded-card" style={{ width, height }} />
      </View>
    );
  }
  if (places.length === 0) {
    return (
      <EmptyState
        icon={PhotoIcon}
        title={t('discover.empty.title')}
        text={t('discover.empty.text')}
      />
    );
  }
  const copies = canLoop ? 2 : 1;
  return (
    <Animated.ScrollView
      ref={scrollRef}
      horizontal
      showsHorizontalScrollIndicator={false}
      onScroll={onScroll}
      scrollEventThrottle={16}
      onScrollBeginDrag={pause}
      onScrollEndDrag={resumeLater}
      onMomentumScrollEnd={resumeLater}
      contentContainerStyle={{ gap: GAP, paddingHorizontal: SCREEN_MARGIN }}
      // The space below is for the shadow of the cards.
      contentContainerClassName="pb-8 pt-2"
    >
      {Array.from({ length: copies }, (_, copy) =>
        places.map((place) => {
          const slot = `${copy}:${place.id}`;
          return (
            <View
              key={slot}
              // The repeated cards only close the loop; screen readers skip them.
              accessibilityElementsHidden={copy > 0}
              importantForAccessibility={copy > 0 ? 'no-hide-descendants' : 'auto'}
            >
              <MarqueeCard
                place={place}
                slot={slot}
                isOpen={openSlot === slot}
                isSaved={favorites.has(place.id)}
                width={width}
                height={height}
                onToggle={toggle}
                onOpen={onOpen}
                onToggleSaved={toggleFavorite}
              />
            </View>
          );
        }),
      )}
    </Animated.ScrollView>
  );
}
