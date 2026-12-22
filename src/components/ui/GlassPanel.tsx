/**
 * @file GlassPanel.tsx
 * @description Frosted glass in three tones: dark on photos, white on the light backgrounds, and
 *   dark on the skies of the weather. Each tone's colour alone gives enough contrast; the blur is
 *   decoration.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-22
 * @module components/ui/GlassPanel
 */
import { BlurView } from 'expo-blur';
import type { ReactNode } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { BLUR_INTENSITY, shadow } from '@/theme/tokens';

export type GlassTone = 'photo' | 'light' | 'sky';

interface GlassPanelProps {
  children: ReactNode;
  tone?: GlassTone;
  /** Shape and outer space, for example `rounded-card` or `m-4`. Default `rounded-panel`. */
  className?: string;
  /** Inner space. Default `px-4 py-3`. */
  contentClassName?: string;
}

/**
 * Blur on Android redraws what lies behind on every frame and is slow on mid-range phones. On a
 * smooth gradient the tinted colour alone looks the same, so Android draws no blur.
 */
export function hasBlur() {
  return Platform.OS !== 'android';
}

const LOOKS: Record<GlassTone, { tint: 'dark' | 'light'; fill: string; edge: string }> = {
  photo: { tint: 'dark', fill: 'bg-glass', edge: '' },
  light: { tint: 'light', fill: 'bg-glass-light', edge: 'border border-glass-edge' },
  sky: { tint: 'dark', fill: 'bg-glass-sky', edge: 'border border-glass-sky-edge' },
};

export function GlassPanel({
  children,
  tone = 'photo',
  className = 'rounded-panel',
  contentClassName = 'px-4 py-3',
}: GlassPanelProps) {
  const { tint, fill, edge } = LOOKS[tone];
  return (
    <View
      testID={`glass-${tone}`}
      className={`overflow-hidden ${edge} ${className}`}
      style={tone === 'light' ? shadow : undefined}
    >
      {hasBlur() ? (
        <BlurView intensity={BLUR_INTENSITY} tint={tint} style={StyleSheet.absoluteFill} />
      ) : null}
      <View className={`${fill} ${contentClassName}`}>{children}</View>
    </View>
  );
}
