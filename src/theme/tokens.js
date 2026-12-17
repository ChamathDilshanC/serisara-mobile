/**
 * @file tokens.js
 * @description Design tokens, documented in docs/DESIGN_SYSTEM.md. Plain JavaScript, because the Tailwind
 *   configuration reads this file too.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module theme/tokens
 */

const colors = {
  ink: '#2F2F2F',
  'ink-strong': '#1B1B1B',
  muted: '#6B6B6B',
  line: '#D2D2D2',
  surface: '#FFFFFF',
  'surface-soft': '#F6F6F6',
  'surface-strong': '#E6E6E6',
  accent: '#E5383B',
  danger: '#C62828',
  glass: 'rgba(16, 24, 32, 0.66)',
  'glass-button': 'rgba(47, 47, 47, 0.56)',
  scrim: 'rgba(0, 0, 0, 0.45)',
  'on-dark': '#FFFFFF',
  'on-dark-muted': '#E8E8E8',
  // One of the three colours Google allows for its credit.
  google: '#5E5E5E',
  'traffic-normal': '#1E8E5A',
  'traffic-slow': '#B86E00',
  'traffic-jam': '#C62828',
};

/** Neutral gradient for places without a photo. */
const placeholder = /** @type {const} */ (['#93A5AE', '#46545D']);

/** Lets a text fade out on a white background. */
const fadeToSurface = /** @type {const} */ (['rgba(255, 255, 255, 0)', '#FFFFFF']);

const radii = { tile: 8, panel: 16, chip: 20, card: 28, pill: 999 };

/** Size and line height. Line heights leave room for Sinhala and Tamil letters. */
const type = {
  title: [28, 38],
  heading: [20, 30],
  body: [16, 26],
  label: [16, 24],
  caption: [14, 20],
};

const fonts = {
  title: 'Poppins_600SemiBold',
  body: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  label: 'Inter_600SemiBold',
};

/** The only shadow. React Native maps it to the platform's own. */
const shadow = { boxShadow: '0 10px 24px rgba(27, 27, 27, 0.18)' };

const SCREEN_MARGIN = 24;
const MIN_TOUCH = 44;
const BLUR_INTENSITY = 30;
const MAX_FONT_SCALE = 1.3;

module.exports = {
  colors,
  placeholder,
  fadeToSurface,
  radii,
  type,
  fonts,
  shadow,
  SCREEN_MARGIN,
  MIN_TOUCH,
  BLUR_INTENSITY,
  MAX_FONT_SCALE,
};
