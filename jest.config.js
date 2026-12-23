/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo',
  // The first test of a run compiles React Native, which takes longer than the default 5 s.
  testTimeout: 60_000,
  clearMocks: true,
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  // Jest has no native Worklets runtime; this loads the web versions of Reanimated and Worklets.
  resolver: 'react-native-reanimated/jest/resolver',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '\\.css$': '<rootDir>/jest.css.js',
    // Jest picks the ES modules of this package, which it cannot load without compiling them.
    '^lucide-react-native/icons/(.*)$':
      '<rootDir>/node_modules/lucide-react-native/dist/cjs/icons/$1.js',
  },
  collectCoverageFrom: [
    'app/**/*.{ts,tsx}',
    'src/**/*.{ts,tsx}',
    '!src/lib/api/schema.d.ts',
    '!**/index.ts',
  ],
  coverageThreshold: { global: { lines: 80, branches: 70 } },
};
