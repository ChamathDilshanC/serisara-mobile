/**
 * @file SkyBackground.tsx
 * @description The colour behind the weather: sunny, cloudy, rain or night, one flat colour each.
 *   When it changes, the new colour fades in over the old one, unless the user wants less motion.
 * @author ChamathDilshanC
 * @created 2026-12-22
 * @lastModified 2026-12-23
 * @module components/ui/SkyBackground
 */
import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

import { useReducedMotion } from '@/lib/useReducedMotion';
import { motion, skies } from '@/theme/tokens';

export type Sky = keyof typeof skies;

function Fill({ sky }: { sky: Sky }) {
  return (
    <View
      testID={`fill:${skies[sky]}`}
      style={[StyleSheet.absoluteFill, { backgroundColor: skies[sky] }]}
    />
  );
}

export function SkyBackground({ sky }: { sky: Sky }) {
  const isReduced = useReducedMotion();
  // The colour below while the new one fades in.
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
      {below === shown || isReduced ? null : <Fill sky={below} />}
      <Animated.View style={[StyleSheet.absoluteFill, { opacity }]}>
        <Fill sky={shown} />
      </Animated.View>
    </View>
  );
}
