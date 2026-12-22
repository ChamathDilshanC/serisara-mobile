/**
 * @file tokens.test.ts
 * @description Contrast of the design tokens, calculated with the WCAG 2.2 formula.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-22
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

const TEXT: [string, Rgb, Rgb][] = [
  ['ink on white', rgb(colors.ink), WHITE],
  ['muted on white', rgb(colors.muted), WHITE],
  ['muted on a soft surface', rgb(colors.muted), rgb(colors['surface-soft'])],
  ['white on the main button', WHITE, rgb(colors['ink-strong'])],
  ['errors on white', rgb(colors.danger), WHITE],
  ['white on the button that deletes', WHITE, rgb(colors.danger)],
  ['white on glass', WHITE, overWhite(colors.glass)],
  ['secondary text on glass', rgb(colors['on-dark-muted']), overWhite(colors.glass)],
  ['links and the action colour on white', rgb(colors.action), WHITE],
  ['white on the action colour', WHITE, rgb(colors.action)],
  ['muted on the mist', rgb(colors.muted), rgb(colors.mist)],
  [
    'ink on light glass over the mist',
    rgb(colors.ink),
    over(colors['glass-light'], rgb(colors.mist)),
  ],
  [
    'muted on light glass over the mist',
    rgb(colors.muted),
    over(colors['glass-light'], rgb(colors.mist)),
  ],
  ['success on white', rgb(colors.success), WHITE],
  ...Object.entries(skies).flatMap(([name, [, middle = '', lowest = '']]) => [
    [`white on the middle of the ${name} sky`, WHITE, rgb(middle)] satisfies [string, Rgb, Rgb],
    [
      `white on sky glass over the ${name} sky`,
      WHITE,
      over(colors['glass-sky'], rgb(lowest)),
    ] satisfies [string, Rgb, Rgb],
  ]),
];

test.each(TEXT)('text reaches 4.5: %s', (_, text, background) => {
  expect(contrast(text, background)).toBeGreaterThanOrEqual(4.5);
});

test.each([
  ['accent', rgb(colors.accent), WHITE],
  ['white icon on a circle button', WHITE, overWhite(colors['glass-button'])],
])('icons reach 3: %s', (_, icon, background) => {
  expect(contrast(icon, background)).toBeGreaterThanOrEqual(3);
});
