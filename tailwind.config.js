const plugin = require('tailwindcss/plugin');

const { colors, fontFaces, fonts, radii, type } = require('./src/theme/tokens');

const px = (value) => `${value}px`;
const mapValues = (object, change) =>
  Object.fromEntries(Object.entries(object).map(([key, value]) => [key, change(value)]));

/** The fonts of Latin letters, until FontScope sets those of the language. */
const fontVariables = plugin(({ addBase }) => {
  addBase({
    ':root': Object.fromEntries(
      Object.entries(fontFaces.latin).map(([role, name]) => [`--font-${role}`, name]),
    ),
  });
});

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.tsx', './src/**/*.tsx'],
  presets: [require('nativewind/preset')],
  theme: {
    // Replaced, not extended: a colour or size outside the design system does not compile.
    colors: { ...colors, transparent: 'transparent' },
    borderRadius: { none: '0px', ...mapValues(radii, px) },
    fontSize: mapValues(type, ([size, line]) => [px(size), px(line)]),
    fontFamily: mapValues(fonts, (name) => [name]),
    extend: { spacing: { screen: '24px', touch: '44px' } },
  },
  plugins: [fontVariables],
};
