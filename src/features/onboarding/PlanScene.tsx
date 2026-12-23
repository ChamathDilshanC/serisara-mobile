/**
 * @file PlanScene.tsx
 * @description Picture of the second page of the intro: a trip of three stops, a car that drives
 *   it, and the hand-over to Google Maps.
 * @author ChamathDilshanC
 * @created 2026-12-22
 * @lastModified 2026-12-23
 * @module features/onboarding/PlanScene
 */
import { useCallback, useState } from 'react';
import { Animated, Easing, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { NavigationIcon } from '@/components/ui';
import { useTranslation } from '@/lib/i18n';
import { colors, illustration, radii, shadow } from '@/theme/tokens';

import type { SceneProps } from './DiscoverScene';
import { pointsOnRoad, ROAD_PATH, ROAD_STOPS } from './road';
import { SceneChip } from './SceneChip';
import { Glow, SCENE_TEXT_SCALE, SceneFrame } from './SceneFrame';
import { useLoops } from './useLoops';

/** Where the road lies in the picture. */
const ROAD = { left: 11, top: 70, width: 320, height: 280 };
const CAR_SIZE = 26;
/** One way along the road. */
const DRIVE_MS = 6000;
/** Where the car stands still, and where it starts. */
const CAR_START = 0.62;
const ICON_SIZE = 16;

const { shares, points } = pointsOnRoad(48);

export function PlanScene({ isActive }: SceneProps) {
  const { t } = useTranslation();
  const [car] = useState(() => new Animated.Value(CAR_START));
  useLoops(
    isActive,
    useCallback(() => {
      car.setValue(CAR_START);
      const driveTo = (toValue: number, share: number) =>
        Animated.timing(car, {
          toValue,
          duration: DRIVE_MS * share,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        });
      // To the end, back to the start, and on to where it began, so each round joins the next.
      return [
        Animated.loop(
          Animated.sequence([
            driveTo(1, 1 - CAR_START),
            driveTo(0, 1),
            driveTo(CAR_START, CAR_START),
          ]),
        ),
      ];
    }, [car]),
  );
  const arrive = (time: string) => t('route.arrive', { time });
  return (
    <SceneFrame>
      <Glow id="intro-plan-glow" left={21} top={30} size={300} />
      <Svg
        width={ROAD.width}
        height={ROAD.height}
        style={{ position: 'absolute', left: ROAD.left, top: ROAD.top }}
      >
        <Path
          d={ROAD_PATH}
          fill="none"
          stroke={colors['surface-container-lowest']}
          strokeWidth={30}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d={ROAD_PATH}
          fill="none"
          stroke={illustration.road}
          strokeWidth={2.5}
          strokeDasharray="7 8"
          strokeLinecap="round"
        />
      </Svg>
      {ROAD_STOPS.map((stop, index) => {
        const isLast = index === ROAD_STOPS.length - 1;
        const size = isLast ? 30 : 26;
        return (
          <View
            key={index}
            style={{
              position: 'absolute',
              left: ROAD.left + stop.x - size / 2,
              top: ROAD.top + stop.y - size / 2,
              width: size,
              height: size,
            }}
            className={`items-center justify-center rounded-pill ${isLast ? 'bg-stop' : 'bg-primary'}`}
          >
            <Text
              maxFontSizeMultiplier={SCENE_TEXT_SCALE}
              className="font-label text-small text-on-dark"
            >
              {index + 1}
            </Text>
          </View>
        );
      })}
      <Animated.View
        style={[
          {
            position: 'absolute',
            left: ROAD.left - CAR_SIZE / 2,
            top: ROAD.top - CAR_SIZE / 2,
            width: CAR_SIZE,
            height: CAR_SIZE,
            borderRadius: radii.pill,
            borderWidth: 3,
            borderColor: colors['surface-container-lowest'],
            backgroundColor: colors.primary,
            transform: [
              {
                translateX: car.interpolate({
                  inputRange: shares,
                  outputRange: points.map(({ x }) => x),
                }),
              },
              {
                translateY: car.interpolate({
                  inputRange: shares,
                  outputRange: points.map(({ y }) => y),
                }),
              },
            ],
          },
          shadow,
        ]}
      />
      <SceneChip
        position={{ left: 150, top: 72 }}
        title={t('intro.places.bridge')}
        details={t('intro.leave', { time: '08:00' })}
      />
      <SceneChip
        isAlignedEnd
        position={{ right: 0, top: 262 }}
        title={t('intro.places.peak')}
        details={`${arrive('08:25')} · ${t('trip.stay', { time: t('units.hours', { hours: 2 }) })}`}
      />
      <SceneChip
        position={{ left: 0, top: 342 }}
        title={t('intro.places.falls')}
        details={arrive('10:50')}
      />
      <View
        style={[{ position: 'absolute', right: 8, top: 8 }, shadow]}
        className="h-10 flex-row items-center gap-2 rounded-pill bg-primary px-3.5"
      >
        <NavigationIcon color={colors['on-dark']} size={ICON_SIZE} />
        <Text
          maxFontSizeMultiplier={SCENE_TEXT_SCALE}
          className="font-label text-small text-on-dark"
        >
          {t('intro.googleMaps')}
        </Text>
      </View>
    </SceneFrame>
  );
}
