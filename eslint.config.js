const { defineConfig } = require('eslint/config');
const expo = require('eslint-config-expo/flat');
const prettier = require('eslint-config-prettier');

module.exports = defineConfig([
  expo,
  prettier,
  { ignores: ['.expo/*', 'dist/*', 'coverage/*', 'android/*', 'ios/*', 'src/lib/api/schema.d.ts'] },
  {
    files: ['**/*.ts', '**/*.tsx'],
    rules: {
      'no-console': 'error',
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-non-null-assertion': 'error',
      'no-restricted-syntax': [
        'error',
        {
          selector:
            "JSXOpeningElement[name.object.name='Animated'] > JSXAttribute[name.name='className']",
          message: 'Classes have no effect here in browsers. Put them on a view inside.',
        },
      ],
      // Features may use each other only through their index.ts.
      'no-restricted-imports': ['error', { patterns: ['@/features/*/*'] }],
    },
  },
  {
    files: ['src/lib/**', 'src/components/**', 'src/stores/**', 'src/theme/**'],
    ignores: ['**/__tests__/**'],
    rules: { 'no-restricted-imports': ['error', { patterns: ['@/features/*'] }] },
  },
]);
