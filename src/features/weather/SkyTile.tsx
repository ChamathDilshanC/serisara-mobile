/**
 * @file SkyTile.tsx
 * @description Blue background of a weather icon. Its white clouds cannot be seen on white.
 * @author ChamathDilshanC
 * @created 2026-12-21
 * @lastModified 2026-12-21
 * @module features/weather/SkyTile
 */
import type { ReactNode } from 'react';
import { View } from 'react-native';

interface SkyTileProps {
  isDay: boolean;
  size: number;
  children: ReactNode;
}

const LARGE = 48;

/** Hidden from screen readers. The view around it says what the weather is like. */
export function SkyTile({ isDay, size, children }: SkyTileProps) {
  return (
    <View
      aria-hidden
      style={{ width: size, height: size }}
      className={`items-center justify-center overflow-hidden ${
        size >= LARGE ? 'rounded-panel' : 'rounded-tile'
      } ${isDay ? 'bg-sky-day' : 'bg-sky-night'}`}
    >
      {children}
    </View>
  );
}
