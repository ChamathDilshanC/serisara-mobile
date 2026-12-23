/**
 * @file Skeleton.tsx
 * @description Grey shape that stands for content while it loads. Does not pulse if the user
 *   wants less motion.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module components/ui/Skeleton
 */
import { useEffect, useState } from 'react';
import { Animated, Easing, View, type ViewStyle } from 'react-native';

import { useReducedMotion } from '@/lib/useReducedMotion';

interface SkeletonProps {
  className?: string;
  /** Only for sizes that are known at run time. */
  style?: ViewStyle;
}

const HALF_PULSE_MS = 1000;

/** Hidden from screen readers. Mark the surrounding view as busy instead. */
export function Skeleton({ className = 'rounded-tile', style }: SkeletonProps) {
  const isReduced = useReducedMotion();
  const [opacity] = useState(() => new Animated.Value(1));
  // Not the class `animate-pulse`: NativeWind restarts it while React renders, and Reanimated warns
  // about that every time.
  useEffect(() => {
    if (isReduced) return;
    const fadeTo = (toValue: number) =>
      Animated.timing(opacity, {
        toValue,
        duration: HALF_PULSE_MS,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      });
    const pulse = Animated.loop(Animated.sequence([fadeTo(0.5), fadeTo(1)]));
    pulse.start();
    return () => {
      pulse.stop();
      opacity.setValue(1);
    };
  }, [isReduced, opacity]);
  return (
    <Animated.View aria-hidden style={{ opacity }}>
      {/* In browsers, classes on the animated view itself have no effect. */}
      <View className={`bg-surface-container-highest ${className}`} style={style} />
    </Animated.View>
  );
}
