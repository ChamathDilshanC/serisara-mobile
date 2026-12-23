/**
 * @file tokens.js
 * @description Design tokens, documented in docs/DESIGN_SYSTEM.md. Plain JavaScript, because the Tailwind
 *   configuration reads this file too.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module theme/tokens
 */

/**
 * Material 3 colour roles, light scheme. The website uses the same values (theme/scheme.ts of
 * serisara-web); change both together. Made with Google's material-color-utilities 0.3.0: primary
 * is the brand blue #1E5FBF, secondary, error and the surfaces come from the Tonal Spot scheme of
 * that blue, tertiary from the green #146C3B. The tests check every pair that carries text.
 */
const scheme = {
  primary: '#1E5FBF',
  'on-primary': '#FFFFFF',
  'primary-container': '#D8E2FF',
  'on-primary-container': '#004494',
  secondary: '#575E71',
  'on-secondary': '#FFFFFF',
  'secondary-container': '#DBE2F9',
  'on-secondary-container': '#3F4759',
  tertiary: '#146C3B',
  'on-tertiary': '#FFFFFF',
  'tertiary-container': '#A1F5B7',
  'on-tertiary-container': '#005229',
  error: '#BA1A1A',
  'on-error': '#FFFFFF',
  'error-container': '#FFDAD6',
  'on-error-container': '#93000A',
  surface: '#F9F9FF',
  'on-surface': '#1A1B20',
  'on-surface-variant': '#44474F',
  'surface-container-lowest': '#FFFFFF',
  'surface-container-low': '#F3F3FA',
  'surface-container': '#EEEDF4',
  'surface-container-high': '#E8E7EF',
  'surface-container-highest': '#E2E2E9',
  outline: '#75777F',
  'outline-variant': '#C4C6D0',
  'inverse-surface': '#2F3036',
  'inverse-on-surface': '#F0F0F7',
  'inverse-primary': '#ADC6FF',
  scrim: 'rgba(0, 0, 0, 0.32)',
};

const colors = {
  ...scheme,
  /** The red stop of the logo. For dots and the last stop of a route only, never for text. */
  stop: '#E5383B',
  // Text and buttons on photos and on the colours of the weather.
  'on-dark': '#FFFFFF',
  'on-dark-muted': '#E3E9FA',
  /** Dark panel for text on photos. Its colour alone gives enough contrast on any photo. */
  'photo-scrim': 'rgba(12, 24, 40, 0.68)',
  'photo-button': 'rgba(47, 47, 47, 0.56)',
  /** Panels on the colours of the weather. */
  'sky-container': 'rgba(9, 24, 48, 0.26)',
  'sky-outline': 'rgba(255, 255, 255, 0.22)',
  'sky-day': '#A9CBEA',
  'sky-night': '#3D5277',
};

/**
 * Pressed state layers of Material 3: the content colour at 12 %, drawn by the ripple over an
 * element of that content colour.
 */
const ripples = {
  'on-primary': 'rgba(255, 255, 255, 0.12)',
  'on-surface': 'rgba(26, 27, 32, 0.12)',
  primary: 'rgba(30, 95, 191, 0.12)',
  'on-dark': 'rgba(255, 255, 255, 0.2)',
};

/** Neutral gradient for places without a photo. */
const placeholder = /** @type {const} */ (['#A9BCCF', '#56616B']);

/** Darkens the top of a photo, so that the buttons and the clock above it stay readable. */
const photoShade = /** @type {const} */ (['rgba(10, 19, 48, 0.45)', 'rgba(10, 19, 48, 0)']);

/** Lets a text fade out on the surface of the screen. */
const fadeToSurface = /** @type {const} */ (['rgba(249, 249, 255, 0)', scheme.surface]);

/**
 * Colours behind the weather, one flat colour each, as Material 3 colours by content. White text
 * reaches 4.5 on each, and on `sky-container` above it (see the tests).
 */
const skies = /** @type {const} */ ({
  sunny: '#1E5FBF',
  cloudy: '#56616E',
  rain: '#364353',
  night: '#18285A',
});

/**
 * Colours of the pictures of the intro. Decoration only: no text sits on them, and every picture
 * says nothing that the text below it does not.
 */
const illustration = /** @type {const} */ ({
  glow: ['#FFFFFF', '#E3EFFB'],
  road: '#C9DBEC',
  templeTile: '#FDEBD3',
  templeIcon: '#B4600E',
  natureTile: '#D9EEDD',
  natureIcon: '#2D7A3E',
  sun: ['#FFE48A', '#FFC233', '#F59E0B'],
  cloud: ['#FFFFFF', '#D7E3EF'],
  drop: ['#7DB6F2', '#2F7BD6'],
  /** The page dots that are not the current page. The current one is `primary` and wider. */
  dot: '#BFD0E0',
});

/** Corner radii of Material 3: small 8, medium 12, large 16, extra large 28, full. */
const radii = { tile: 8, chip: 8, panel: 12, card: 16, sheet: 28, pill: 999 };

/** Size and line height. Line heights leave room for Sinhala and Tamil letters. */
const type = {
  display: [64, 72],
  large: [40, 48],
  title: [28, 36],
  heading: [20, 28],
  body: [16, 26],
  label: [16, 24],
  caption: [14, 20],
  small: [12, 18],
};

/**
 * Fonts by role. Each role is a CSS variable, so that one view at the root can swap in the
 * Noto fonts for Sinhala and Tamil (src/components/FontScope.tsx). React Native has no font
 * fallback lists. The Noto fonts also contain Latin letters and digits.
 */
const fontFaces = {
  latin: {
    title: 'PlusJakartaSans_700Bold',
    heading: 'PlusJakartaSans_600SemiBold',
    body: 'Inter_400Regular',
    medium: 'Inter_500Medium',
    label: 'Inter_600SemiBold',
  },
  sinhala: {
    title: 'NotoSansSinhala_600SemiBold',
    heading: 'NotoSansSinhala_600SemiBold',
    body: 'NotoSansSinhala_400Regular',
    medium: 'NotoSansSinhala_500Medium',
    label: 'NotoSansSinhala_600SemiBold',
  },
  tamil: {
    title: 'NotoSansTamil_600SemiBold',
    heading: 'NotoSansTamil_600SemiBold',
    body: 'NotoSansTamil_400Regular',
    medium: 'NotoSansTamil_500Medium',
    label: 'NotoSansTamil_600SemiBold',
  },
};

/** The role names, as Tailwind classes `font-title` and so on. */
const fonts = Object.fromEntries(
  Object.keys(fontFaces.latin).map((role) => [role, `var(--font-${role})`]),
);

/** Elevation level 1 of Material 3, for cards that lie on the surface. */
const shadow = { boxShadow: '0 1px 3px 1px rgba(0, 0, 0, 0.08), 0 1px 2px rgba(0, 0, 0, 0.16)' };

/**
 * Soft rings around a field that has the focus, an error or an accepted value, in the colours of
 * `primary`, `error` and `tertiary`. The border in the full colour carries the meaning.
 */
const rings = {
  action: '0 0 0 3px rgba(30, 95, 191, 0.18)',
  danger: '0 0 0 3px rgba(186, 26, 26, 0.16)',
  success: '0 0 0 3px rgba(20, 108, 59, 0.16)',
};

const SCREEN_MARGIN = 24;
const MIN_TOUCH = 44;
const MAX_FONT_SCALE = 1.3;

/** Motion, in milliseconds and points. Reduced motion replaces all of it with no movement. */
const motion = { rise: 12, riseMs: 280, pressMs: 120, skyFadeMs: 600 };

module.exports = {
  colors,
  ripples,
  placeholder,
  fadeToSurface,
  photoShade,
  scheme,
  skies,
  illustration,
  radii,
  type,
  fonts,
  fontFaces,
  shadow,
  rings,
  motion,
  SCREEN_MARGIN,
  MIN_TOUCH,
  MAX_FONT_SCALE,
};
