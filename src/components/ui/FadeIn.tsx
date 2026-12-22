/**
 * @file FadeIn.tsx
 * @description Lets new content appear softly instead of all at once.
 * @author ChamathDilshanC
 * @created 2026-12-21
 * @lastModified 2026-12-22
 * @module components/ui/FadeIn
 */
import { type ReactNode, useEffect, useState } from 'react';
import { Animated, Easing } from 'react-native';

import { useReducedMotion } from '@/lib/useReducedMotion';
import { motion } from '@/theme/tokens';

export function FadeIn({ children }: { children: ReactNode }) {
  const isReduced = useReducedMotion();
  const [progress] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (isReduced) {
      progress.setValue(1);
      return;
    }
    const appear = Animated.timing(progress, {
      toValue: 1,
      duration: motion.riseMs,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    });
    appear.start();
    return () => appear.stop();
  }, [isReduced, progress]);
  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [motion.rise, 0] });
  return (
    <Animated.View style={{ opacity: progress, transform: [{ translateY }] }}>
      {children}
    </Animated.View>
  );
}
