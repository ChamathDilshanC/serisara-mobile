/**
 * @file tokens.test.ts
 * @description Contrast of the Material 3 colour roles and the app's own layers, calculated with
 *   the WCAG 2.2 formula.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module theme/__tests__/tokens
 */
import { colors, skies } from '@/theme/tokens';

type Rgb = [number, number, number];
const WHITE: Rgb = [255, 255, 255];

function rgb(hex: string): Rgb {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
  return [r, g, b];
}

/** The colour that results from a translucent layer over another colour. */
function over(rgba: string, below: Rgb): Rgb {
  const [r = 0, g = 0, b = 0, alpha = 1] = (rgba.match(/[\d.]+/g) ?? []).map(Number);
  return [r, g, b].map((value, at) => value * alpha + (below[at] ?? 0) * (1 - alpha)) as Rgb;
}

/** Over the brightest possible photo. */
const overWhite = (rgba: string) => over(rgba, WHITE);

function luminance(color: Rgb) {
  const [r = 0, g = 0, b = 0] = color.map((value) => {
    const part = value / 255;
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: Rgb, b: Rgb) {
  const [dark = 0, light = 0] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (light + 0.05) / (dark + 0.05);
}

const role = (name: keyof typeof colors) => rgb(colors[name]);

/** Every pair of Material 3 roles that carries text, and the app's own dark layers. */
const TEXT: [string, Rgb, Rgb][] = [
  ['on-surface on surface', role('on-surface'), role('surface')],
  ['on-surface-variant on surface', role('on-surface-variant'), role('surface')],
  [
    'on-surface-variant on the highest container',
    role('on-surface-variant'),
    role('surface-container-highest'),
  ],
  // Blue text reaches 4.5 only on white: screens and sheets are white for this reason.
  ['primary on surface', role('primary'), role('surface')],
  ['primary on a sheet', role('primary'), role('surface-container-lowest')],
  ['on-primary on primary', role('on-primary'), role('primary')],
  [
    'on-primary-container on its container',
    role('on-primary-container'),
    role('primary-container'),
  ],
  [
    'on-secondary-container on its container',
    role('on-secondary-container'),
    role('secondary-container'),
  ],
  [
    'on-tertiary-container on its container',
    role('on-tertiary-container'),
    role('tertiary-container'),
  ],
  ['tertiary on surface', role('tertiary'), role('surface')],
  ['error on surface', role('error'), role('surface')],
  ['on-error on error', role('on-error'), role('error')],
  ['on-error-container on its container', role('on-error-container'), role('error-container')],
  ['inverse-on-surface on inverse-surface', role('inverse-on-surface'), role('inverse-surface')],
  ['white on the photo scrim', WHITE, overWhite(colors['photo-scrim'])],
  ['secondary text on the photo scrim', role('on-dark-muted'), overWhite(colors['photo-scrim'])],
  ...Object.entries(skies).flatMap(([name, sky]) => [
    [`white on the ${name} colour`, WHITE, rgb(sky)] satisfies [string, Rgb, Rgb],
    [
      `white on a panel over the ${name} colour`,
      WHITE,
      over(colors['sky-container'], rgb(sky)),
    ] satisfies [string, Rgb, Rgb],
  ]),
];

test.each(TEXT)('text reaches 4.5: %s', (_, text, background) => {
  expect(contrast(text, background)).toBeGreaterThanOrEqual(4.5);
});

test.each([
  ['the stop red', role('stop'), WHITE],
  ['outline on surface', role('outline'), role('surface')],
  ['white icon on a circle button', WHITE, overWhite(colors['photo-button'])],
])('icons reach 3: %s', (_, icon, background) => {
  expect(contrast(icon, background)).toBeGreaterThanOrEqual(3);
});
