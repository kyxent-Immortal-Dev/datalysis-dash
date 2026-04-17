import type { Config } from 'jest';

const config: Config = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/tests'],
  testMatch: ['**/*.test.ts'],
  moduleNameMapper: {
    '^@domain/(.*)$': '<rootDir>/src/domain/$1',
    '^@application/(.*)$': '<rootDir>/src/application/$1',
    '^@infrastructure/(.*)$': '<rootDir>/src/infrastructure/$1',
    '^@adapters/(.*)$': '<rootDir>/src/adapters/$1',
  },
  collectCoverageFrom: ['src/**/*.ts', '!src/index.ts', '!src/infrastructure/etl/**'],
  coverageReporters: ['text', 'lcov'],
};

export default config;
