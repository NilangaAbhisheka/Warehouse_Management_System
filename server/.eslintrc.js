module.exports = {
  env: {
    node: true,
    commonjs: true,
    es2021: true,
    // Add Jest environment to allow Jest globals
    jest: true
  },
  extends: 'eslint:recommended',
  parserOptions: {
    ecmaVersion: 12
  },
  rules: {
    'no-unused-vars': ['error', { 
      'argsIgnorePattern': '^_',  // Ignore variables that start with underscore
      'varsIgnorePattern': '^_',
      'caughtErrorsIgnorePattern': '^_' // Specifically ignore caught errors named with underscore
    }]
  },
  // Add overrides for test files
  overrides: [
    {
      files: ['**/*.test.js', 'tests/**/*.js', 'jest.setup.js'],
      env: {
        jest: true
      },
      globals: {
        describe: 'readonly',
        expect: 'readonly',
        it: 'readonly',
        test: 'readonly',
        beforeEach: 'readonly',
        afterEach: 'readonly',
        beforeAll: 'readonly',
        afterAll: 'readonly',
        jest: 'readonly'
      }
    }
  ]
}; 