/**
 * @file WeatherIcon.tsx
 * @description Animated icon of the weather.
 * @author ChamathDilshanC
 * @created 2026-12-21
 * @lastModified 2026-12-22
 * @module features/weather/WeatherIcon
 */
import { useIsFocused } from 'expo-router';
import LottieView from 'lottie-react-native';
import { useEffect, useRef } from 'react';

import { useReducedMotion } from '@/lib/useReducedMotion';

import { animationOf } from './animations';
import { SkyTile } from './SkyTile';
import type { WeatherIconProps } from './types';

/** A moment in which rain drops and the lightning are visible. */
const STILL_AT = 0.3;

export function WeatherIcon({
  condition,
  isDay,
  size,
  motion = 'still',
  isBare = false,
}: WeatherIconProps) {
  const isReduced = useReducedMotion();
  const isFocused = useIsFocused();
  const view = useRef<LottieView>(null);
  const isMoving = motion !== 'still' && !isReduced;
  const isPaused = motion === 'loop' && isMoving && !isFocused;

  // A screen below another one stays alive. Its icons would go on using the processor.
  useEffect(() => {
    if (!isPaused) return;
    const paused = view.current;
    paused?.pause();
    return () => paused?.resume();
  }, [isPaused]);

  const icon = (
    <LottieView
      // The library does not go back to a still picture by itself.
      key={`${condition}-${isDay}-${isMoving}`}
      ref={view}
      source={animationOf(condition, isDay)}
      style={{ width: size, height: size }}
      {...(isMoving ? { autoPlay: true, loop: motion === 'loop' } : { progress: STILL_AT })}
    />
  );
  if (isBare) return icon;
  return (
    <SkyTile isDay={isDay} size={size}>
      {icon}
    </SkyTile>
  );
}
