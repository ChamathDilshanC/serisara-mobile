/**
 * @file Backdrop.tsx
 * @description The calm background of a screen: a pale sky that fades to white. It lies behind
 *   everything and takes no touches.
 * @author ChamathDilshanC
 * @created 2026-12-22
 * @lastModified 2026-12-22
 * @module components/ui/Backdrop
 */
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet } from 'react-native';

import { backdrop, welcome } from '@/theme/tokens';

const GRADIENTS = { screen: backdrop, welcome };
/** Where the middle colour sits. The lower part stays white, under lists and forms. */
const STOPS = { screen: [0, 0.45, 1], welcome: [0, 0.4, 0.72] } as const;

/**
 * Put it first inside the screen's root view.
 *
 * @param variant - `welcome` has more sky, for onboarding and sign-in.
 */
export function Backdrop({ variant = 'screen' }: { variant?: keyof typeof GRADIENTS }) {
  return (
    <LinearGradient
      testID={`backdrop-${variant}`}
      aria-hidden
      pointerEvents="none"
      colors={GRADIENTS[variant]}
      locations={STOPS[variant]}
      style={StyleSheet.absoluteFill}
    />
  );
}
