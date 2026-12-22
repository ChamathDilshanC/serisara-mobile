/**
 * @file tokens.js
 * @description Design tokens, documented in docs/DESIGN_SYSTEM.md. Plain JavaScript, because the Tailwind
 *   configuration reads this file too.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-22
 * @module theme/tokens
 */

const colors = {
  ink: '#1F252B',
  'ink-strong': '#1B1B1B',
  muted: '#56616B',
  line: '#D3DFEA',
  surface: '#FFFFFF',
  'surface-soft': '#F2F6FA',
  'surface-strong': '#E3EBF3',
  mist: '#E6F0FA',
  accent: '#E5383B',
  action: '#1E5FBF',
  danger: '#B42318',
  success: '#146C3B',
  // Dark glass for text on photos. Its colour alone gives enough contrast on any photo.
  glass: 'rgba(12, 24, 40, 0.68)',
  'glass-button': 'rgba(47, 47, 47, 0.56)',
  // Frosted white glass on the light backgrounds.
  'glass-light': 'rgba(255, 255, 255, 0.72)',
  'glass-edge': 'rgba(255, 255, 255, 0.9)',
  // Dark glass on the skies of the weather.
  'glass-sky': 'rgba(9, 24, 48, 0.26)',
  'glass-sky-edge': 'rgba(255, 255, 255, 0.22)',
  'sky-day': '#A9CBEA',
  'sky-night': '#3D5277',
  scrim: 'rgba(10, 19, 48, 0.4)',
  'on-dark': '#FFFFFF',
  'on-dark-muted': '#E3E9FA',
};

/** Neutral gradient for places without a photo. */
const placeholder = /** @type {const} */ (['#A9BCCF', '#56616B']);

/** Darkens the top of a photo, so that the buttons and the clock above it stay readable. */
const photoShade = /** @type {const} */ (['rgba(10, 19, 48, 0.45)', 'rgba(10, 19, 48, 0)']);

/** Lets a text fade out on a white background. */
const fadeToSurface = /** @type {const} */ (['rgba(255, 255, 255, 0)', '#FFFFFF']);

/** Background of the screens, from a pale sky at the top to white. */
const backdrop = /** @type {const} */ (['#E6F0FA', '#F4F8FC', '#FFFFFF']);

/** Background of the welcome, sign-in and onboarding screens: a little more sky. */
const welcome = /** @type {const} */ (['#CFE3F7', '#E8F1FA', '#FFFFFF']);

/**
 * Skies behind the weather, from top to bottom. White text reaches 4.5 on the middle colour
 * of each, and on `glass-sky` over the lowest one (see the tests).
 */
const skies = /** @type {const} */ ({
  sunny: ['#1257B4', '#2B73CF', '#4E8FDB'],
  cloudy: ['#44505F', '#5F6C7A', '#76828E'],
  rain: ['#1F2935', '#364353', '#4E5A68'],
  night: ['#0A1330', '#18285A', '#2E3F7A'],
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
  /** The page dots that are not the current page. The current one is `ink-strong` and wider. */
  dot: '#BFD0E0',
});

const radii = { tile: 8, chip: 12, panel: 16, card: 20, sheet: 28, pill: 999 };

/** Size and line height. Line heights leave room for Sinhala and Tamil letters. */
const type = {
  display: [72, 80],
  large: [44, 52],
  title: [30, 40],
  heading: [20, 30],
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
    title: 'Montserrat_700Bold',
    heading: 'Montserrat_600SemiBold',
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

/** The only shadow. React Native maps it to the platform's own. */
const shadow = { boxShadow: '0 12px 30px rgba(28, 58, 92, 0.12)' };

/**
 * Soft rings around a field that has the focus, an error or an accepted value, in the colours of
 * `action`, `danger` and `success`. The border in the full colour carries the meaning.
 */
const rings = {
  action: '0 0 0 3px rgba(30, 95, 191, 0.18)',
  danger: '0 0 0 3px rgba(180, 35, 24, 0.16)',
  success: '0 0 0 3px rgba(20, 108, 59, 0.16)',
};

const SCREEN_MARGIN = 24;
const MIN_TOUCH = 44;
const BLUR_INTENSITY = 40;
const MAX_FONT_SCALE = 1.3;

/** Motion, in milliseconds and points. Reduced motion replaces all of it with no movement. */
const motion = { rise: 12, riseMs: 280, pressMs: 120, skyFadeMs: 600 };

module.exports = {
  colors,
  placeholder,
  fadeToSurface,
  photoShade,
  backdrop,
  welcome,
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
  BLUR_INTENSITY,
  MAX_FONT_SCALE,
};
