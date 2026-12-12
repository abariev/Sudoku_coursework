export default {
  preset: 'ts-jest',
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/src/setupTests.ts'],
  moduleNameMapper: {
    '\\.(css|less|scss)$': 'identity-obj-proxy'
  },
  transform: {
    '^.+\\.tsx?$': [
      'ts-jest',
      {
        tsconfig: {
          jsx: 'react-jsx',
          esModuleInterop: true,
          verbatimModuleSyntax: false,
          types: ['jest', 'node', 'vite/client']
        }
      }
    ]
  },
  collectCoverageFrom: ['src/components/SudokuGrid/SudokuGrid.tsx'],
  coverageThreshold: {
    './src/components/SudokuGrid/SudokuGrid.tsx': {
      branches: 90,
      functions: 90,
      lines: 90,
      statements: 90
    }
  }
}
