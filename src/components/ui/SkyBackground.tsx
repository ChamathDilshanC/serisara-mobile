/**
 * @file SkyBackground.tsx
 * @description The sky behind the weather: sunny, cloudy, rain or night. When the sky changes,
 *   the new one fades in over the old one; with reduced motion it replaces it at once.
 * @author ChamathDilshanC
 * @created 2026-12-22
 * @lastModified 2026-12-22
 * @module components/ui/SkyBackground
 */
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

import { useReducedMotion } from '@/lib/useReducedMotion';
import { motion, skies } from '@/theme/tokens';

export type Sky = keyof typeof skies;

const STOPS = [0, 0.5, 1] as const;

function Gradient({ sky }: { sky: Sky }) {
  return <LinearGradient colors={skies[sky]} locations={STOPS} style={StyleSheet.absoluteFill} />;
}

export function SkyBackground({ sky }: { sky: Sky }) {
  const isReduced = useReducedMotion();
  // The sky below while the new one fades in.
  const [below, setBelow] = useState(sky);
  const [shown, setShown] = useState(sky);
  const [opacity] = useState(() => new Animated.Value(1));

  if (sky !== shown) {
    setBelow(shown);
    setShown(sky);
  }

  useEffect(() => {
    if (isReduced || below === shown) {
      opacity.setValue(1);
      return;
    }
    opacity.setValue(0);
    const fade = Animated.timing(opacity, {
      toValue: 1,
      duration: motion.skyFadeMs,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: true,
    });
    fade.start(({ finished }) => {
      if (finished) setBelow(shown);
    });
    return () => fade.stop();
  }, [below, isReduced, opacity, shown]);

  return (
    <View testID={`sky-${shown}`} aria-hidden pointerEvents="none" style={StyleSheet.absoluteFill}>
      {below === shown || isReduced ? null : <Gradient sky={below} />}
      <Animated.View style={[StyleSheet.absoluteFill, { opacity }]}>
        <Gradient sky={shown} />
      </Animated.View>
    </View>
  );
}
