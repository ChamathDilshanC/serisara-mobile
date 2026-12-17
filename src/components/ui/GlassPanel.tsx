/**
 * @file GlassPanel.tsx
 * @description Dark translucent panel for text on photos. Its colour alone gives enough contrast;
 *   the blur is decoration.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module components/ui/GlassPanel
 */
import { BlurView } from 'expo-blur';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { BLUR_INTENSITY } from '@/theme/tokens';

interface GlassPanelProps {
  children: ReactNode;
  className?: string;
}

export function GlassPanel({ children, className = '' }: GlassPanelProps) {
  return (
    <View className={`overflow-hidden rounded-panel ${className}`}>
      <BlurView intensity={BLUR_INTENSITY} tint="dark" style={StyleSheet.absoluteFill} />
      <View className="bg-glass px-4 py-3">{children}</View>
    </View>
  );
}
