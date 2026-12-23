/**
 * @file Backdrop.tsx
 * @description The calm background of a screen: the flat surface of Material 3. It lies behind
 *   the content and is skipped by screen readers.
 * @author ChamathDilshanC
 * @created 2026-12-22
 * @lastModified 2026-12-23
 * @module components/ui/Backdrop
 */
import { View } from 'react-native';

const FILLS = { screen: 'bg-surface', welcome: 'bg-surface-container-low' };

/**
 * Put it first inside the screen's root view.
 *
 * @param variant - `welcome` is a tone darker, for onboarding and sign-in.
 */
export function Backdrop({ variant = 'screen' }: { variant?: keyof typeof FILLS }) {
  return (
    <View
      testID={`backdrop-${variant}`}
      aria-hidden
      pointerEvents="none"
      className={`absolute inset-0 ${FILLS[variant]}`}
    />
  );
}
