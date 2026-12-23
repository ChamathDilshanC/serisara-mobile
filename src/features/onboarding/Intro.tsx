/**
 * @file Intro.tsx
 * @description The intro: three pages to swipe or step through, with page dots, Skip, Next and Get
 *   started. Knows nothing about navigation.
 * @author ChamathDilshanC
 * @created 2026-12-22
 * @lastModified 2026-12-23
 * @module features/onboarding/Intro
 */
import { useRef, useState } from 'react';
import {
  Animated,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Pressable,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ArrowRightIcon, Backdrop, PrimaryButton } from '@/components/ui';
import { LanguageSection } from '@/features/profile';
import { useTranslation } from '@/lib/i18n';
import { useAnnouncement } from '@/lib/useAnnouncement';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { colors, illustration, MAX_FONT_SCALE, radii } from '@/theme/tokens';

import { DiscoverScene, type SceneProps } from './DiscoverScene';
import { PlanScene } from './PlanScene';
import { ReadyScene } from './ReadyScene';

interface Page {
  key: 'discover' | 'plan' | 'ready';
  Scene: (props: SceneProps) => React.JSX.Element;
  /** The last page lets people choose their language, which its text promises. */
  hasLanguages?: boolean;
}

const PAGES: Page[] = [
  { key: 'discover', Scene: DiscoverScene },
  { key: 'plan', Scene: PlanScene },
  { key: 'ready', Scene: ReadyScene, hasLanguages: true },
];

const DOT = { size: 8, current: 22 };

interface IntroProps {
  /** Skip and Get started both end the intro. */
  onDone: () => void;
}

export function Intro({ onDone }: IntroProps) {
  const { t } = useTranslation();
  const { width } = useWindowDimensions();
  const { top, bottom } = useSafeAreaInsets();
  const isReduced = useReducedMotion();
  const pager = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [index, setIndex] = useState(0);
  // Pages of a horizontal list do not stretch to its height everywhere, so they get it measured.
  const [pageHeight, setPageHeight] = useState<number>();
  const [scrollX] = useState(() => new Animated.Value(0));
  const isLast = index === PAGES.length - 1;
  const titleOf = (page: Page) => t(`intro.${page.key}.title`);
  // Screen readers stay on the button, so the new page is read out.
  const current = PAGES[index];
  useAnnouncement(index > 0 && current ? titleOf(current) : null);

  const goTo = (next: number) => {
    setIndex(next);
    pager.current?.scrollTo({ x: next * width, animated: !isReduced });
  };
  const onScroll = ({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) =>
    scrollX.setValue(nativeEvent.contentOffset.x);
  const onSwiped = ({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) =>
    setIndex(Math.round(nativeEvent.contentOffset.x / width));

  return (
    <View className="flex-1">
      <Backdrop variant="welcome" />
      <View style={{ paddingTop: top + 8 }} className="min-h-touch flex-row justify-end px-4">
        {isLast ? null : (
          <Pressable
            accessibilityRole="button"
            onPress={onDone}
            className="min-h-touch min-w-touch items-center justify-center px-3 active:opacity-70"
          >
            <Text
              maxFontSizeMultiplier={MAX_FONT_SCALE}
              className="font-label text-label text-on-surface"
            >
              {t('intro.skip')}
            </Text>
          </Pressable>
        )}
      </View>
      <ScrollView
        ref={pager}
        horizontal
        pagingEnabled
        className="flex-1"
        onLayout={({ nativeEvent }) => setPageHeight(nativeEvent.layout.height)}
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={onScroll}
        onMomentumScrollEnd={onSwiped}
        contentContainerStyle={{ flexGrow: 1 }}
      >
        {PAGES.map((page, position) => {
          const { key, Scene, hasLanguages } = page;
          return (
            <View
              key={key}
              testID={`intro-${key}`}
              aria-hidden={position !== index}
              style={{ width, height: pageHeight }}
              className="px-screen"
            >
              <Scene isActive={position === index} />
              {hasLanguages ? (
                <View className="pt-4">
                  <LanguageSection isCompact />
                </View>
              ) : null}
              <View className="gap-3 pt-6">
                <Text
                  accessibilityRole="header"
                  maxFontSizeMultiplier={MAX_FONT_SCALE}
                  className="font-title text-title text-on-surface"
                >
                  {titleOf(page)}
                </Text>
                <Text
                  maxFontSizeMultiplier={MAX_FONT_SCALE}
                  className="font-body text-body text-on-surface-variant"
                >
                  {t(`intro.${key}.text`)}
                </Text>
              </View>
            </View>
          );
        })}
      </ScrollView>
      <View
        style={{ paddingBottom: bottom + 24 }}
        className="flex-row items-center justify-between gap-4 px-screen pt-8"
      >
        <Dots count={PAGES.length} index={index} scrollX={scrollX} pageWidth={width} />
        <PrimaryButton
          label={t(isLast ? 'intro.start' : 'intro.next')}
          icon={ArrowRightIcon}
          onPress={isLast ? onDone : () => goTo(index + 1)}
        />
      </View>
    </View>
  );
}

interface DotsProps {
  count: number;
  index: number;
  scrollX: Animated.Value;
  pageWidth: number;
}

/** The current page is a wider dark dot. While swiping, the dots follow the finger. */
function Dots({ count, index, scrollX, pageWidth }: DotsProps) {
  const { t } = useTranslation();
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={t('intro.page', { page: index + 1, count })}
      className="flex-row items-center gap-1.5"
    >
      {Array.from({ length: count }, (_, dot) => {
        const inputRange = [dot - 1, dot, dot + 1].map((page) => page * pageWidth);
        const follow = <T extends number | string>(outputRange: T[]) =>
          scrollX.interpolate({ inputRange, outputRange, extrapolate: 'clamp' });
        return (
          <Animated.View
            key={dot}
            testID={dot === index ? 'dot-current' : 'dot'}
            style={{
              height: DOT.size,
              borderRadius: radii.pill,
              width: follow([DOT.size, DOT.current, DOT.size]),
              backgroundColor: follow([illustration.dot, colors.primary, illustration.dot]),
            }}
          />
        );
      })}
    </View>
  );
}
