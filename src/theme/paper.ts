/**
 * @file paper.ts
 * @description The React Native Paper theme of the app: Material 3 with the colour roles of
 *   tokens.js and the fonts of the language shown. Paper's own text styles use the same faces as
 *   the `font-*` classes, so its components and ours look alike.
 * @author ChamathDilshanC
 * @created 2026-12-23
 * @lastModified 2026-12-23
 * @module theme/paper
 */
import { configureFonts, MD3LightTheme, type MD3Theme } from 'react-native-paper';

import { colors, fontFaces } from './tokens';

export type Script = keyof typeof fontFaces;

/** Paper multiplies this by up to 7; 4 gives the 28 of a large M3 surface at most. */
const ROUNDNESS = 4;

/** The elevated surfaces of Material 3, all tinted with the primary colour. */
const ELEVATION = {
  level0: 'transparent',
  level1: colors['surface-container-low'],
  level2: colors['surface-container'],
  level3: colors['surface-container-high'],
  level4: colors['surface-container-high'],
  level5: colors['surface-container-highest'],
};

/**
 * Builds the theme for a script. Display and headline styles take the title face, titles and
 * labels the label face, body styles the body face.
 *
 * @example paperTheme('sinhala').fonts.bodyLarge.fontFamily // 'NotoSansSinhala_400Regular'
 */
export function paperTheme(script: Script): MD3Theme {
  const faces = fontFaces[script];
  const roles = {
    displayLarge: faces.title,
    displayMedium: faces.title,
    displaySmall: faces.title,
    headlineLarge: faces.title,
    headlineMedium: faces.title,
    headlineSmall: faces.heading,
    titleLarge: faces.heading,
    titleMedium: faces.label,
    titleSmall: faces.label,
    labelLarge: faces.label,
    labelMedium: faces.medium,
    labelSmall: faces.medium,
    bodyLarge: faces.body,
    bodyMedium: faces.body,
    bodySmall: faces.body,
  } as const;
  const config = Object.fromEntries(
    // The faces carry their weight in the file, so the weight stays normal.
    Object.entries(roles).map(([role, fontFamily]) => [role, { fontFamily, fontWeight: '400' }]),
  );
  return {
    ...MD3LightTheme,
    roundness: ROUNDNESS,
    fonts: configureFonts({ config }),
    colors: {
      ...MD3LightTheme.colors,
      primary: colors.primary,
      onPrimary: colors['on-primary'],
      primaryContainer: colors['primary-container'],
      onPrimaryContainer: colors['on-primary-container'],
      secondary: colors.secondary,
      onSecondary: colors['on-secondary'],
      secondaryContainer: colors['secondary-container'],
      onSecondaryContainer: colors['on-secondary-container'],
      tertiary: colors.tertiary,
      onTertiary: colors['on-tertiary'],
      tertiaryContainer: colors['tertiary-container'],
      onTertiaryContainer: colors['on-tertiary-container'],
      error: colors.error,
      onError: colors['on-error'],
      errorContainer: colors['error-container'],
      onErrorContainer: colors['on-error-container'],
      background: colors.surface,
      onBackground: colors['on-surface'],
      surface: colors.surface,
      onSurface: colors['on-surface'],
      surfaceVariant: colors['surface-container-highest'],
      onSurfaceVariant: colors['on-surface-variant'],
      outline: colors.outline,
      outlineVariant: colors['outline-variant'],
      inverseSurface: colors['inverse-surface'],
      inverseOnSurface: colors['inverse-on-surface'],
      inversePrimary: colors['inverse-primary'],
      scrim: colors.scrim,
      backdrop: colors.scrim,
      elevation: ELEVATION,
    },
  };
}
