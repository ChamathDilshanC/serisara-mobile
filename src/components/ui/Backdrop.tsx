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

/**
 * Put it first inside the screen's root view. Always white: blue text in `primary` reaches 4.5:1
 * only on white, so no screen sits on a tinted container.
 */
export function Backdrop() {
  return (
    <View
      testID="backdrop"
      aria-hidden
      pointerEvents="none"
      className="absolute inset-0 bg-surface"
    />
  );
}
