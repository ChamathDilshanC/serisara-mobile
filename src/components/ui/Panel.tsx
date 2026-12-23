/**
 * @file Panel.tsx
 * @description A flat container of Material 3 in one of three tones: dark on photos, a surface
 *   container on the screens, and a darker layer on the colours of the weather.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module components/ui/Panel
 */
import type { ReactNode } from 'react';
import { View } from 'react-native';

export type PanelTone = 'photo' | 'surface' | 'sky';

interface PanelProps {
  children: ReactNode;
  tone?: PanelTone;
  /** Shape and outer space, for example `rounded-card` or `m-4`. Default `rounded-panel`. */
  className?: string;
  /** Inner space. Default `px-4 py-3`. */
  contentClassName?: string;
}

/** The dark tones carry enough contrast for white text by their colour alone. */
const FILLS: Record<PanelTone, string> = {
  photo: 'bg-photo-scrim',
  surface: 'border border-outline-variant bg-surface-container-lowest',
  sky: 'bg-sky-container',
};

export function Panel({
  children,
  tone = 'photo',
  className = 'rounded-panel',
  contentClassName = 'px-4 py-3',
}: PanelProps) {
  return (
    <View testID={`panel-${tone}`} className={`overflow-hidden ${FILLS[tone]} ${className}`}>
      <View className={contentClassName}>{children}</View>
    </View>
  );
}
