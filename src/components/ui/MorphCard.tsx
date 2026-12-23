/**
 * @file MorphCard.tsx
 * @description A card with two faces that turns from one into the other. At rest it is a photo
 *   from edge to edge: title and subtitle at the top left, a small button at the top right, a row
 *   of facts at the bottom. Opened, the photo moves into a rounded frame that becomes a carousel,
 *   the title moves under it and grows, the button drops to the bottom as a full-width button,
 *   the facts move above it, and the text and the controls of the carousel come in last.
 *   After the "reading morph card" of 21st.dev, rebuilt for React Native.
 * @author ChamathDilshanC
 * @created 2026-12-23
 * @lastModified 2026-12-23
 * @module components/ui/MorphCard
 */
import { LinearGradient } from 'expo-linear-gradient';
import { type ReactNode, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  interpolateColor,
  type SharedValue,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { useReducedMotion } from '@/lib/useReducedMotion';
import { cardScrim, colors, creditShade, MAX_FONT_SCALE, radii, shadow } from '@/theme/tokens';

import { IconCircleButton } from './IconCircleButton';
import { BackIcon, ForwardIcon } from './icons';
import { Photo } from './Photo';

export interface MorphStat {
  value: string;
  label: string;
  /** Shown at rest only; the open face has less room. */
  isRestOnly?: boolean;
}

export interface MorphCardProps {
  title: string;
  subtitle?: string | null;
  /** Comes in last on the open face, at most two lines. */
  description?: string | null;
  /** The first is the photo at rest; all of them make the carousel. */
  photoUrls: string[];
  stats: MorphStat[];
  actionLabel: string;
  onAction: () => void;
  isOpen: boolean;
  onToggle: () => void;
  /** Read by screen readers instead of the texts on the card, which they skip. */
  accessibilityLabel: string;
  openHint: string;
  photoLabels: { previous: string; next: string; page: (index: number, count: number) => string };
  /** The credit of the photo at rest, as plain text. */
  restCredit?: string | null;
  /** The credit of the photo on show in the carousel, usually a link. */
  renderCredit?: (index: number) => ReactNode;
  /** On the photo of the open face, top right. */
  corner?: ReactNode;
  width: number;
  height: number;
}

/** Shared by both faces. */
const OUTER_RADIUS = 24;
const INSET = 6;
const INNER_RADIUS = OUTER_RADIUS - INSET;
const PAD = 18;
const OPEN_PAD = 14;
const FRAME_OF_HEIGHT = 0.44;
const TITLE_LINE = 26;
const SUBTITLE_LINE = 18;
const STAT_HEIGHT = 38;
/** Space between two stats, so long values end in an ellipsis instead of touching. */
const STAT_GUTTER = 8;
const PILL_SIZE = [88, 34] as const;
const BUTTON_HEIGHT = 48;
const DURATION_MS = 520;
const SLIDE_MS = 360;

type Box = { x: number; y: number; w: number; h: number };

/** Leading curve: reaches its end before p does, so later layers wait for earlier ones. */
function lead(p: number, k: number) {
  'worklet';
  return 1 - Math.pow(1 - Math.min(Math.max(p, 0), 1), k);
}

/** Progress of p through [a, b], eased in and out. */
function segment(p: number, a: number, b: number) {
  'worklet';
  const t = Math.min(Math.max((p - a) / (b - a), 0), 1);
  return t * t * (3 - 2 * t);
}

function mix(a: Box, b: Box, t: number): Box {
  'worklet';
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    w: a.w + (b.w - a.w) * t,
    h: a.h + (b.h - a.h) * t,
  };
}

/** Every box of both faces, from the size of the card alone. */
function layout(width: number, height: number, statCount: number, openStatCount: number) {
  const frameHeight = Math.round(height * FRAME_OF_HEIGHT);
  const bodyTop = INSET + frameHeight + 12;
  const pillX = width - PAD - PILL_SIZE[0];
  const titleWidthAtRest = pillX - PAD - 10;
  const buttonY = height - OPEN_PAD - BUTTON_HEIGHT;
  const statsY = buttonY - 12 - STAT_HEIGHT;
  const restColumn = (width - 2 * PAD) / Math.max(statCount, 1);
  const openColumn = (width - 2 * OPEN_PAD) / Math.max(openStatCount, 1);
  let openIndex = 0;
  return {
    frame: [
      { x: -1, y: -1, w: width + 2, h: height + 2 },
      { x: INSET, y: INSET, w: width - 2 * INSET, h: frameHeight },
    ] as [Box, Box],
    title: [
      { x: PAD, y: PAD - 2, w: titleWidthAtRest, h: TITLE_LINE * 2 },
      { x: OPEN_PAD + 2, y: bodyTop, w: width - 2 * OPEN_PAD, h: TITLE_LINE * 2 },
    ] as [Box, Box],
    button: [
      { x: pillX, y: PAD, w: PILL_SIZE[0], h: PILL_SIZE[1] },
      { x: OPEN_PAD, y: buttonY, w: width - 2 * OPEN_PAD, h: BUTTON_HEIGHT },
    ] as [Box, Box],
    stats: Array.from({ length: statCount }, (_, index) => {
      const rest = {
        x: PAD + index * restColumn,
        y: height - PAD - STAT_HEIGHT,
        w: restColumn - STAT_GUTTER,
        h: STAT_HEIGHT,
      };
      const column = Math.min(openIndex, Math.max(openStatCount - 1, 0));
      openIndex += 1;
      return [
        rest,
        {
          x: OPEN_PAD + 2 + column * openColumn,
          y: statsY,
          w: openColumn - STAT_GUTTER,
          h: STAT_HEIGHT,
        },
      ] as [Box, Box];
    }),
    description: {
      x: OPEN_PAD + 2,
      y: bodyTop + TITLE_LINE + SUBTITLE_LINE + 10,
      w: width - 2 * OPEN_PAD - 4,
    },
    frameHeight,
  };
}

type Layout = ReturnType<typeof layout>;

/** Places a layer between its two boxes; `relativeTo` turns card positions into frame ones. */
function useBoxStyle(
  boxes: [Box, Box],
  progress: SharedValue<number>,
  k: number,
  relativeTo?: [Box, Box],
  frameK = 1.5,
) {
  return useAnimatedStyle(() => {
    const p = segment(progress.value, 0, 1);
    const box = mix(boxes[0], boxes[1], lead(p, k));
    const origin = relativeTo ? mix(relativeTo[0], relativeTo[1], lead(p, frameK)) : null;
    return {
      position: 'absolute',
      left: box.x - (origin?.x ?? 0),
      top: box.y - (origin?.y ?? 0),
      width: box.w,
    };
  });
}

interface InkProps {
  layout: Layout;
  progress: SharedValue<number>;
  title: string;
  subtitle?: string | null;
  restCredit?: string | null;
  stats: MorphStat[];
  /** Light ink lies inside the frame and is clipped by it; dark ink lies under the frame. */
  isLight: boolean;
}

/** One copy of every text in one colour. Two copies with the same geometry make the morph. */
function Ink({ layout: geo, progress, title, subtitle, restCredit, stats, isLight }: InkProps) {
  const relative = isLight ? geo.frame : undefined;
  const titleStyle = useBoxStyle(geo.title, progress, 2.4, relative);
  const creditStyle = useAnimatedStyle(() => ({ opacity: 1 - segment(progress.value, 0, 0.3) }));
  const primary = isLight ? 'text-on-dark' : 'text-on-surface';
  const secondary = isLight ? 'text-on-dark-muted' : 'text-on-surface-variant';
  return (
    <>
      <Animated.View style={titleStyle}>
        <Text
          numberOfLines={2}
          maxFontSizeMultiplier={MAX_FONT_SCALE}
          className={`font-title text-heading ${primary}`}
        >
          {title}
        </Text>
        {subtitle ? (
          <Text
            numberOfLines={1}
            maxFontSizeMultiplier={MAX_FONT_SCALE}
            className={`font-medium text-caption ${secondary}`}
          >
            {subtitle}
          </Text>
        ) : null}
        {isLight && restCredit ? (
          <Animated.View style={creditStyle}>
            {/* Two lines, so the licence is never cut off. */}
            <Text
              numberOfLines={2}
              maxFontSizeMultiplier={MAX_FONT_SCALE}
              className="mt-1 font-body text-small text-on-dark-muted"
            >
              {restCredit}
            </Text>
          </Animated.View>
        ) : null}
      </Animated.View>
      {stats.map((stat, index) => {
        const boxes = geo.stats[index];
        return boxes ? (
          <StatInk
            key={stat.label}
            stat={stat}
            boxes={boxes}
            progress={progress}
            relative={relative}
            primary={primary}
            secondary={secondary}
          />
        ) : null;
      })}
    </>
  );
}

function StatInk({
  stat,
  boxes,
  progress,
  relative,
  primary,
  secondary,
}: {
  stat: MorphStat;
  boxes: [Box, Box];
  progress: SharedValue<number>;
  relative?: [Box, Box];
  primary: string;
  secondary: string;
}) {
  const place = useBoxStyle(boxes, progress, 1, relative);
  const fade = useAnimatedStyle(() => ({
    opacity: stat.isRestOnly ? 1 - segment(progress.value, 0, 0.25) : 1,
  }));
  return (
    <Animated.View style={[place, fade]}>
      <Text
        numberOfLines={1}
        maxFontSizeMultiplier={MAX_FONT_SCALE}
        className={`font-label text-label ${primary}`}
      >
        {stat.value}
      </Text>
      <Text
        numberOfLines={1}
        maxFontSizeMultiplier={MAX_FONT_SCALE}
        className={`font-body text-small ${secondary}`}
      >
        {stat.label}
      </Text>
    </Animated.View>
  );
}

function Slide({
  url,
  index,
  position,
  frameWidth,
}: {
  url: string;
  index: number;
  position: SharedValue<number>;
  frameWidth: SharedValue<number>;
}) {
  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: (index - position.value) * frameWidth.value }],
  }));
  return (
    <Animated.View style={[{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }, style]}>
      <Photo url={url} />
    </Animated.View>
  );
}

/**
 * The card. Its open state belongs to the parent, so that a list can keep one card open at a
 * time. Under reduced motion it switches faces at once.
 *
 * @example
 * <MorphCard title="Diyaluma Falls" photoUrls={urls} stats={stats} isOpen={open} ... />
 */
export function MorphCard({
  title,
  subtitle,
  description,
  photoUrls,
  stats,
  actionLabel,
  onAction,
  isOpen,
  onToggle,
  accessibilityLabel,
  openHint,
  photoLabels,
  restCredit,
  renderCredit,
  corner,
  width,
  height,
}: MorphCardProps) {
  const isReduced = useReducedMotion();
  const progress = useSharedValue(isOpen ? 1 : 0);
  const [page, setPage] = useState(0);
  const slide = useSharedValue(0);
  const openStats = stats.filter((stat) => !stat.isRestOnly);
  const geo = layout(width, height, stats.length, openStats.length);
  const frameWidth = useDerivedValue(
    () => mix(geo.frame[0], geo.frame[1], lead(segment(progress.value, 0, 1), 1.5)).w,
  );
  const count = Math.max(photoUrls.length, 1);

  useEffect(() => {
    const target = isOpen ? 1 : 0;
    progress.set(
      isReduced
        ? target
        : withTiming(target, { duration: DURATION_MS, easing: Easing.inOut(Easing.cubic) }),
    );
  }, [isOpen, isReduced, progress]);

  // More photos may arrive while the card is open; the page stays within them.
  const current = Math.min(page, count - 1);

  useEffect(() => {
    slide.set(
      isReduced
        ? current
        : withTiming(current, { duration: SLIDE_MS, easing: Easing.out(Easing.cubic) }),
    );
  }, [current, isReduced, slide]);

  const frameStyle = useAnimatedStyle(() => {
    const p = lead(segment(progress.value, 0, 1), 1.5);
    const box = mix(geo.frame[0], geo.frame[1], p);
    return {
      left: box.x,
      top: box.y,
      width: box.w,
      height: box.h,
      borderRadius: OUTER_RADIUS + 1 + (INNER_RADIUS - OUTER_RADIUS - 1) * p,
    };
  });
  const scrimStyle = useAnimatedStyle(() => ({ opacity: 1 - segment(progress.value, 0, 0.5) }));
  const controlsStyle = useAnimatedStyle(() => ({ opacity: segment(progress.value, 0.85, 1) }));
  const descriptionStyle = useAnimatedStyle(() => {
    const shown = segment(progress.value, 0.8, 1);
    return { opacity: shown, transform: [{ translateY: (1 - shown) * 8 }] };
  });
  const buttonPlace = useAnimatedStyle(() => {
    const p = lead(segment(progress.value, 0, 1), 3);
    const box = mix(geo.button[0], geo.button[1], p);
    return {
      position: 'absolute',
      left: box.x,
      top: box.y,
      width: box.w,
      height: box.h,
      backgroundColor: interpolateColor(
        segment(progress.value, 0.2, 0.7),
        [0, 1],
        [colors['photo-button'], colors.primary],
      ),
    };
  });

  const go = (step: number) => setPage((current + step + count) % count);

  return (
    <View
      className="overflow-hidden bg-surface-container-lowest"
      style={[shadow, { width, height, borderRadius: OUTER_RADIUS }]}
    >
      {/* The whole card opens and closes it; the controls lie above this button. */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={openHint}
        accessibilityState={{ expanded: isOpen }}
        onPress={onToggle}
        className="absolute inset-0"
      />
      <View
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        className="absolute inset-0"
      >
        <Ink
          layout={geo}
          progress={progress}
          title={title}
          subtitle={subtitle}
          stats={stats}
          isLight={false}
        />
      </View>
      {description ? (
        <Animated.View
          accessibilityElementsHidden={!isOpen}
          importantForAccessibility={isOpen ? 'auto' : 'no-hide-descendants'}
          pointerEvents="none"
          style={[
            {
              position: 'absolute',
              left: geo.description.x,
              top: geo.description.y,
              width: geo.description.w,
            },
            descriptionStyle,
          ]}
        >
          <Text
            numberOfLines={2}
            maxFontSizeMultiplier={MAX_FONT_SCALE}
            className="font-body text-caption text-on-surface-variant"
          >
            {description}
          </Text>
        </Animated.View>
      ) : null}
      <Animated.View
        pointerEvents="box-none"
        style={[
          { position: 'absolute', overflow: 'hidden', backgroundColor: colors['on-surface'] },
          frameStyle,
        ]}
      >
        <View pointerEvents="none" className="absolute inset-0">
          {(photoUrls.length > 0 ? photoUrls : ['']).map((url, index) => (
            <Slide
              key={`${url}-${index}`}
              url={url}
              index={index}
              position={slide}
              frameWidth={frameWidth}
            />
          ))}
        </View>
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, scrimStyle]}>
          <LinearGradient
            colors={cardScrim.colors}
            locations={cardScrim.locations}
            style={{ flex: 1 }}
          />
        </Animated.View>
        <View
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          className="absolute inset-0"
        >
          <Ink
            layout={geo}
            progress={progress}
            title={title}
            subtitle={subtitle}
            restCredit={restCredit}
            stats={stats}
            isLight
          />
        </View>
        <Animated.View
          pointerEvents={isOpen ? 'box-none' : 'none'}
          accessibilityElementsHidden={!isOpen}
          importantForAccessibility={isOpen ? 'auto' : 'no-hide-descendants'}
          style={[StyleSheet.absoluteFill, controlsStyle]}
        >
          <LinearGradient
            pointerEvents="none"
            colors={creditShade}
            style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 56 }}
          />
          {corner ? <View className="absolute right-3 top-3">{corner}</View> : null}
          {count > 1 ? (
            <>
              <View className="absolute left-2 top-1/2 -mt-[22px]">
                <IconCircleButton
                  icon={BackIcon}
                  label={photoLabels.previous}
                  onPress={() => go(-1)}
                />
              </View>
              <View className="absolute right-2 top-1/2 -mt-[22px]">
                <IconCircleButton
                  icon={ForwardIcon}
                  label={photoLabels.next}
                  onPress={() => go(1)}
                />
              </View>
              <View className="absolute bottom-2 right-3 flex-row">
                {photoUrls.map((url, index) => (
                  <Pressable
                    key={`${url}-${index}`}
                    accessibilityRole="button"
                    accessibilityLabel={photoLabels.page(index + 1, count)}
                    accessibilityState={{ selected: index === current }}
                    onPress={() => setPage(index)}
                    hitSlop={8}
                    className="h-7 w-7 items-center justify-center"
                  >
                    <View
                      className={`h-1.5 rounded-pill ${index === current ? 'w-4 bg-on-dark' : 'w-1.5 bg-on-dark-muted opacity-60'}`}
                    />
                  </Pressable>
                ))}
              </View>
            </>
          ) : null}
          <View className="absolute bottom-2.5 left-3 right-24">{renderCredit?.(current)}</View>
        </Animated.View>
      </Animated.View>
      <Animated.View style={[buttonPlace, { borderRadius: radii.pill, overflow: 'hidden' }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${actionLabel}, ${title}`}
          onPress={onAction}
          // The pill at rest is 34 points high; this makes its target 46.
          hitSlop={6}
          className="flex-1 items-center justify-center px-3 active:opacity-80"
        >
          <Text
            numberOfLines={1}
            maxFontSizeMultiplier={MAX_FONT_SCALE}
            className="font-label text-caption text-on-primary"
          >
            {actionLabel}
          </Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}
