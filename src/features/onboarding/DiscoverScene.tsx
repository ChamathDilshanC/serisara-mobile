/**
 * @file DiscoverScene.tsx
 * @description Picture of the first page of the intro: places around a pin, with a ring that
 *   spreads from it like a search.
 * @author ChamathDilshanC
 * @created 2026-12-22
 * @lastModified 2026-12-23
 * @module features/onboarding/DiscoverScene
 */
import { useCallback, useState } from 'react';
import { Animated, Easing, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { CloudIcon, NatureIcon, TempleIcon, WaterfallIcon } from '@/components/ui';
import { useTranslation } from '@/lib/i18n';
import { colors, illustration, radii, shadow } from '@/theme/tokens';

import { Glow, SceneFrame } from './SceneFrame';
import { SceneChip } from './SceneChip';
import { repeat, swing, useLoops } from './useLoops';

const RING_MS = 2800;
const FLOAT_MS = 4000;
const PIN_SIZE = 30;
const SMALL_ICON = 18;

export interface SceneProps {
  /** Only the page in view moves. */
  isActive: boolean;
}

export function DiscoverScene({ isActive }: SceneProps) {
  const { t } = useTranslation();
  const [ring] = useState(() => new Animated.Value(0));
  const [floatFirst] = useState(() => new Animated.Value(0));
  const [floatSecond] = useState(() => new Animated.Value(1));
  useLoops(
    isActive,
    useCallback(() => {
      ring.setValue(0);
      floatFirst.setValue(0);
      floatSecond.setValue(1);
      return [
        repeat(ring, RING_MS, Easing.out(Easing.ease)),
        swing(floatFirst, 0, 1, FLOAT_MS / 2),
        // Half a period later than the first card, so the two never move in step.
        swing(floatSecond, 1, 0, FLOAT_MS / 2),
      ];
    }, [floatFirst, floatSecond, ring]),
  );
  const distance = (metres: number) => t('units.metres', { value: metres });
  return (
    <SceneFrame>
      <Glow id="intro-discover-glow" left={31} top={36} size={280} />
      <Animated.View
        style={{
          position: 'absolute',
          left: 71,
          top: 76,
          width: 200,
          height: 200,
          borderRadius: radii.pill,
          borderWidth: 2,
          borderColor: colors['sky-day'],
          opacity: ring.interpolate({ inputRange: [0, 1], outputRange: [0.9, 0] }),
          transform: [
            { scale: ring.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1.25] }) },
          ],
        }}
      />
      <Svg width={140} height={140} style={{ position: 'absolute', left: 101, top: 106 }}>
        <Circle
          cx={70}
          cy={70}
          r={69}
          fill="none"
          stroke={colors['sky-day']}
          strokeWidth={1.5}
          strokeDasharray="5 5"
        />
      </Svg>
      <View
        style={[{ position: 'absolute', left: 141, top: 140 }, shadow]}
        className="h-[60px] w-[60px] items-center justify-center rounded-pill bg-surface-container-lowest"
      >
        <Svg viewBox="0 0 24 24" width={PIN_SIZE} height={PIN_SIZE}>
          <Path
            d="M12 2.5a7 7 0 0 0-7 7c0 5.2 7 12 7 12s7-6.8 7-12a7 7 0 0 0-7-7Z"
            fill={colors.stop}
          />
          <Circle cx={12} cy={9.5} r={2.6} fill={colors['surface-container-lowest']} />
        </Svg>
      </View>
      <View
        style={[{ position: 'absolute', left: 252, top: 74 }, shadow]}
        className="h-[34px] w-[34px] items-center justify-center rounded-pill bg-surface-container-lowest"
      >
        <WaterfallIcon color={colors.primary} size={SMALL_ICON} />
      </View>
      <SceneChip
        position={{ left: 0, top: 20 }}
        float={floatFirst}
        tile={{
          icon: TempleIcon,
          background: illustration.templeTile,
          color: illustration.templeIcon,
        }}
        title={t('intro.places.tooth')}
        details={`${distance(650)} · ${t('categories.temple')}`}
      />
      <SceneChip
        position={{ right: 0, top: 214 }}
        float={floatSecond}
        tile={{
          icon: NatureIcon,
          background: illustration.natureTile,
          color: illustration.natureIcon,
        }}
        title={t('intro.places.lake')}
        details={`${distance(400)} · ${t('categories.nature')}`}
      />
      <SceneChip
        isPill
        position={{ left: 36, top: 318 }}
        leading={<CloudIcon color={colors.primary} size={SMALL_ICON} />}
        title={t('intro.nearYou', { temperature: t('units.degrees', { value: 22 }) })}
      />
    </SceneFrame>
  );
}
