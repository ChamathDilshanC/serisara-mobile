/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo',
  // The first test of a run compiles React Native, which takes longer than the default 5 s.
  testTimeout: 60_000,
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  moduleNameMapper: { '^@/(.*)$': '<rootDir>/src/$1', '\\.css$': '<rootDir>/jest.css.js' },
  collectCoverageFrom: [
    'app/**/*.{ts,tsx}',
    'src/**/*.{ts,tsx}',
    '!src/lib/api/schema.d.ts',
    '!**/index.ts',
  ],
  coverageThreshold: { global: { lines: 80, branches: 70 } },
};
