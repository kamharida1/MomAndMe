/** @type {import('ts-jest').JestConfigWithTsJest} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts', '<rootDir>/jest.setup.unit.ts'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  testMatch: ['**/__tests__/**/*.(test|spec).(ts|tsx)'],
  testPathIgnorePatterns: [
    '/node_modules/',
    '/e2e/',
    '/__tests__/components/',
    '/__tests__/accessibility/',
  ],
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/*.d.ts',
    '!src/mock-data/**',
    '!src/stress/**',
  ],
  coveragePathIgnorePatterns: [
    '/node_modules/',
    '/src/mock-data/',
    '/src/stress/simulator.ts',
  ],
  coverageThreshold: {
    './src/shared/utils/safe-route.ts': {
      statements: 85,
      branches: 80,
      functions: 85,
      lines: 85,
    },
    './src/features/subscription/lib/premium-access.ts': {
      statements: 100,
      branches: 100,
      functions: 100,
      lines: 100,
    },
    './src/core/offline/offline-sync.ts': {
      statements: 70,
      branches: 60,
      functions: 70,
      lines: 70,
    },
    './src/navigation/deep-link-path.ts': {
      statements: 80,
      branches: 75,
      functions: 80,
      lines: 80,
    },
  },
  transform: {
    '^.+\\.tsx?$': [
      'ts-jest',
      {
        tsconfig: {
          jsx: 'react-jsx',
          types: ['jest', 'node'],
        },
      },
    ],
  },
};
