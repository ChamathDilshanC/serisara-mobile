/**
 * @file ReadyScene.tsx
 * @description Picture of the third page of the intro: sun, cloud and rain, the weather at a stop
 *   and a trip saved for the road.
 * @author ChamathDilshanC
 * @created 2026-12-22
 * @lastModified 2026-12-23
 * @module features/onboarding/ReadyScene
 */
import { useCallback, useState } from 'react';
import { Animated, Text } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg';

import { DownloadIcon } from '@/components/ui';
import { useTranslation } from '@/lib/i18n';
import { colors, illustration } from '@/theme/tokens';

import type { SceneProps } from './DiscoverScene';
import { SceneChip } from './SceneChip';
import { Glow, SCENE_TEXT_SCALE, SceneFrame } from './SceneFrame';
import { repeat, swing, useLoops } from './useLoops';

/** The picture is lower than the others: the choice of language follows below it. */
const HEIGHT = 320;
/** Where the weather lies in the picture, and the centre of the sun inside it. */
const SKY = { left: 41, top: 50, width: 260, height: 230 };
const SUN = { x: 110, y: 100, radius: 46 };
/** The rays turn in a square around the sun. */
const RAYS_SIZE = 160;
const RAYS_PATH =
  'M80 2v14M80 144v14M2 80h14M144 80h14M25 25l10 10M125 125l10 10M25 135l10-10M125 35l10-10';
const CLOUD_PATH = 'M84 196h112a34 34 0 0 0 2-68 46 46 0 0 0-88-10 38 38 0 0 0-26 78Z';
/** Each drop falls 0.5 s, about a third of a round, after the one before. */
const DROPS = [
  { x: 112, phase: 0 },
  { x: 146, phase: 0.3125 },
  { x: 180, phase: 0.625 },
].map(({ x, phase }) => ({ phase, path: `M${x} 204c0 0-7 9-7 13a7 7 0 0 0 14 0c0-4-7-13-7-13Z` }));
const SPIN_MS = 30000;
const SWAY_MS = 5000;
const RAIN_MS = 1600;
const SMALL_ICON = 18;

const layer = { position: 'absolute', left: SKY.left, top: SKY.top } as const;

/** Rain progress of one drop: the shared round, shifted by its phase and wrapped at 1. */
function dropProgress(rain: Animated.Value, phase: number): Animated.AnimatedInterpolation<number> {
  return rain.interpolate({
    inputRange: phase === 0 ? [0, 1] : [0, 1 - phase, 1 - phase + 0.0001, 1],
    outputRange: phase === 0 ? [0, 1] : [phase, 1, 0, phase],
  });
}

export function ReadyScene({ isActive }: SceneProps) {
  const { t } = useTranslation();
  const [spin] = useState(() => new Animated.Value(0));
  const [sway] = useState(() => new Animated.Value(0));
  const [rain] = useState(() => new Animated.Value(0));
  const isMoving = useLoops(
    isActive,
    useCallback(() => {
      spin.setValue(0);
      sway.setValue(0);
      rain.setValue(0);
      return [repeat(spin, SPIN_MS), swing(sway, 0, 1, SWAY_MS / 2), repeat(rain, RAIN_MS)];
    }, [rain, spin, sway]),
  );
  const [sunLight, sunMiddle, sunDeep] = illustration.sun;
  const [cloudTop, cloudBottom] = illustration.cloud;
  const [dropTop, dropBottom] = illustration.drop;
  return (
    <SceneFrame height={HEIGHT}>
      <Glow id="intro-ready-glow" left={21} top={20} size={300} />
      <Animated.View
        style={{
          position: 'absolute',
          left: SKY.left + SUN.x - RAYS_SIZE / 2,
          top: SKY.top + SUN.y - RAYS_SIZE / 2,
          transform: [
            { rotate: spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) },
          ],
        }}
      >
        <Svg width={RAYS_SIZE} height={RAYS_SIZE}>
          <Path
            d={RAYS_PATH}
            stroke={sunMiddle}
            strokeWidth={6}
            strokeLinecap="round"
            opacity={0.55}
          />
        </Svg>
      </Animated.View>
      <Svg width={SKY.width} height={SKY.height} style={layer}>
        <Defs>
          <RadialGradient id="intro-sun" cx="40%" cy="35%" r="70%">
            <Stop offset="0" stopColor={sunLight} />
            <Stop offset="0.6" stopColor={sunMiddle} />
            <Stop offset="1" stopColor={sunDeep} />
          </RadialGradient>
        </Defs>
        <Circle cx={SUN.x} cy={SUN.y} r={SUN.radius} fill="url(#intro-sun)" />
      </Svg>
      <Animated.View
        style={[
          layer,
          {
            transform: [
              { translateX: sway.interpolate({ inputRange: [0, 1], outputRange: [0, 8] }) },
            ],
          },
        ]}
      >
        <Svg width={SKY.width} height={SKY.height}>
          <Defs>
            <LinearGradient id="intro-cloud" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={cloudTop} />
              <Stop offset="1" stopColor={cloudBottom} />
            </LinearGradient>
          </Defs>
          <Path
            d={CLOUD_PATH}
            fill="url(#intro-cloud)"
            stroke={colors['surface-container-lowest']}
            strokeWidth={2}
          />
        </Svg>
      </Animated.View>
      {DROPS.map(({ path, phase }, index) => {
        const progress = dropProgress(rain, phase);
        // Still, every drop shows; moving, each fades in and out as it falls.
        const motion = isMoving
          ? {
              opacity: progress.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 1, 0] }),
              transform: [
                { translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [-6, 18] }) },
              ],
            }
          : null;
        const gradient = `intro-drop-${index}`;
        return (
          <Animated.View key={path} style={[layer, motion]}>
            <Svg width={SKY.width} height={SKY.height}>
              <Defs>
                <LinearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0" stopColor={dropTop} />
                  <Stop offset="1" stopColor={dropBottom} />
                </LinearGradient>
              </Defs>
              <Path d={path} fill={`url(#${gradient})`} />
            </Svg>
          </Animated.View>
        );
      })}
      <SceneChip
        position={{ left: 0, top: 18 }}
        leading={
          <Text
            maxFontSizeMultiplier={SCENE_TEXT_SCALE}
            className="font-heading text-heading text-on-surface"
          >
            {t('units.degrees', { value: 24 })}
          </Text>
        }
        title={t('intro.at', { time: '10:50' })}
        details={t('intro.places.falls')}
      />
      <SceneChip
        isPill
        position={{ right: 0, top: 150 }}
        leading={<DownloadIcon color={colors.tertiary} size={SMALL_ICON} />}
        title={t('intro.offline')}
      />
    </SceneFrame>
  );
}
