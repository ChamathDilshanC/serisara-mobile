/**
 * @file useLoops.ts
 * @description Endless animations of the pictures of the intro, which run only on the page in view
 *   and never with reduced motion.
 * @author ChamathDilshanC
 * @created 2026-12-22
 * @lastModified 2026-12-22
 * @module features/onboarding/useLoops
 */
import { useEffect } from 'react';
import { AccessibilityInfo, Animated, Easing } from 'react-native';

import { useReducedMotion } from '@/lib/useReducedMotion';

/**
 * Starts the animations while `isRunning` and stops them when the page leaves the screen.
 *
 * @param build - Sets the values to where the movement starts and returns the animations. Keep it
 *   stable with `useCallback`, or the animations restart on every render.
 * @returns Whether the picture moves, so that it can show a still pose instead.
 */
export function useLoops(isRunning: boolean, build: () => Animated.CompositeAnimation[]): boolean {
  const isReduced = useReducedMotion();
  const isMoving = isRunning && !isReduced;
  useEffect(() => {
    if (!isMoving) return;
    let animation: Animated.CompositeAnimation | null = null;
    let isStopped = false;
    // The hook above learns the setting only after the first render. Asking again here means that
    // nothing moves, not even for a moment, when motion is reduced.
    void AccessibilityInfo.isReduceMotionEnabled().then((isReducedNow) => {
      if (isStopped || isReducedNow) return;
      animation = Animated.parallel(build(), { stopTogether: false });
      animation.start();
    });
    return () => {
      isStopped = true;
      animation?.stop();
    };
  }, [build, isMoving]);
  return isMoving;
}

/** From `from` to `to` and back, each way in `halfMs`, without end. */
export function swing(value: Animated.Value, from: number, to: number, halfMs: number) {
  const leg = (toValue: number) =>
    Animated.timing(value, {
      toValue,
      duration: halfMs,
      easing: Easing.inOut(Easing.sin),
      useNativeDriver: true,
    });
  return Animated.loop(Animated.sequence([leg(to), leg(from)]));
}

/** From 0 to 1 in `ms`, then from 0 again, without end. */
export function repeat(value: Animated.Value, ms: number, easing = Easing.linear) {
  return Animated.loop(
    Animated.timing(value, { toValue: 1, duration: ms, easing, useNativeDriver: true }),
  );
}
