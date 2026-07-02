/** @type {import('jest-expo').JestConfigWithTsJest} */
const base = require('./jest.config.js');

module.exports = {
  ...base,
  preset: 'jest-expo',
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  testMatch: [
    '<rootDir>/__tests__/components/**/*.test.tsx',
    '<rootDir>/__tests__/accessibility/**/*.test.tsx',
  ],
  testPathIgnorePatterns: ['/node_modules/', '/e2e/'],
  transform: undefined,
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?)|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@sentry/react-native|native-base|react-native-svg)',
  ],
};
