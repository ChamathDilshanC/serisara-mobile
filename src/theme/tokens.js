/**
 * @file tokens.js
 * @description Design tokens, documented in docs/DESIGN_SYSTEM.md. Plain JavaScript, because the Tailwind
 *   configuration reads this file too.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module theme/tokens
 */

/** The brand palette, chosen by the maintainer on 2026-12-23, used with white. */
const brand = {
  'brand-deep': '#1B4EF5',
  'brand-blue': '#3874FF',
  'brand-sky': '#5996FF',
  'brand-blossom': '#F4CEFF',
};

/**
 * Material 3 colour roles, light scheme, made from the brand palette on white. The website uses
 * the same values (theme/scheme.ts of serisara-web); change both together. Primary is #1D6FF4, the
 * button blue: the maintainer asked for #2373F4, and this shade looks the same but gives white
 * text 4.5. Secondary is the deep blue of the palette, the secondary container its blossom pink,
 * tertiary stays green for ratings and success. The tests check every pair that carries text.
 */
const scheme = {
  primary: '#1D6FF4',
  'on-primary': '#FFFFFF',
  'primary-container': '#DDE7FF',
  'on-primary-container': '#1B4EF5',
  secondary: '#1B4EF5',
  'on-secondary': '#FFFFFF',
  'secondary-container': '#F4CEFF',
  'on-secondary-container': '#4A1460',
  tertiary: '#146C3B',
  'on-tertiary': '#FFFFFF',
  'tertiary-container': '#A1F5B7',
  'on-tertiary-container': '#005229',
  error: '#BA1A1A',
  'on-error': '#FFFFFF',
  'error-container': '#FFDAD6',
  'on-error-container': '#93000A',
  surface: '#FFFFFF',
  'on-surface': '#171B26',
  'on-surface-variant': '#454B5B',
  'surface-container-lowest': '#FFFFFF',
  'surface-container-low': '#F7F9FF',
  'surface-container': '#F0F4FF',
  'surface-container-high': '#E9EEFC',
  'surface-container-highest': '#E2E8F8',
  outline: '#737A8C',
  'outline-variant': '#C9D0E0',
  'inverse-surface': '#2C3040',
  'inverse-on-surface': '#EFF2FB',
  'inverse-primary': '#A9C4FF',
  scrim: 'rgba(0, 0, 0, 0.32)',
};

const colors = {
  ...scheme,
  ...brand,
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
  'on-surface': 'rgba(23, 27, 38, 0.12)',
  primary: 'rgba(29, 111, 244, 0.12)',
  'on-dark': 'rgba(255, 255, 255, 0.2)',
};

/** Neutral gradient for places without a photo. */
const placeholder = /** @type {const} */ ([brand['brand-sky'], brand['brand-deep']]);

/** Darkens the top of a photo, so that the buttons and the clock above it stay readable. */
const photoShade = /** @type {const} */ (['rgba(10, 19, 48, 0.45)', 'rgba(10, 19, 48, 0)']);

/**
 * Over the photo of a morph card at rest: dark at the top and the bottom, where the texts lie, and
 * clear in the middle. The dark ends are `photo-scrim`, so white text keeps its contrast.
 */
const cardScrim = /** @type {const} */ ({
  colors: [
    colors['photo-scrim'],
    'rgba(12, 24, 40, 0)',
    'rgba(12, 24, 40, 0)',
    colors['photo-scrim'],
  ],
  locations: [0, 0.34, 0.55, 1],
});

/** Under the credit and the dots at the bottom of an open card's photo. */
const creditShade = /** @type {const} */ (['rgba(12, 24, 40, 0)', 'rgba(12, 24, 40, 0.55)']);

/** Lets a text fade out on the surface of the screen. */
const fadeToSurface = /** @type {const} */ (['rgba(255, 255, 255, 0)', scheme.surface]);

/**
 * Colours behind the weather, one flat colour each, as Material 3 colours by content. White text
 * reaches 4.5 on each, and on `sky-container` above it (see the tests).
 */
const skies = /** @type {const} */ ({
  sunny: '#1B4EF5',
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
  dot: '#C9D8FF',
});

/** Corner radii of Material 3: small 8, medium 12, large 16, extra large 28, full. */
const radii = { tile: 8, chip: 8, panel: 12, card: 16, sheet: 28, pill: 999 };

/**
 * Size and line height. A step smaller than Material 3's defaults since 2026-12-23, as the
 * maintainer asked; body text stays at 15. Line heights leave room for Sinhala and Tamil letters.
 */
const type = {
  display: [56, 64],
  large: [34, 42],
  title: [24, 32],
  heading: [18, 26],
  body: [15, 24],
  label: [15, 22],
  caption: [13, 19],
  small: [12, 17],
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
  action: '0 0 0 3px rgba(29, 111, 244, 0.18)',
  danger: '0 0 0 3px rgba(186, 26, 26, 0.16)',
  success: '0 0 0 3px rgba(20, 108, 59, 0.16)',
};

const SCREEN_MARGIN = 24;
const MIN_TOUCH = 44;
const MAX_FONT_SCALE = 1.3;

/** Motion, in milliseconds and points. Reduced motion replaces all of it with no movement. */
const motion = { rise: 12, riseMs: 280, pressMs: 120, skyFadeMs: 600 };

module.exports = {
  brand,
  colors,
  ripples,
  placeholder,
  cardScrim,
  creditShade,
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
