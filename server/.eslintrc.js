module.exports = {
  env: {
    node: true,
    es6: true,
    jest: true // Add Jest environment to recognize test globals
  },
  extends: ['eslint:recommended'],
  parserOptions: {
    ecmaVersion: 2020
  },
  rules: {
    'no-unused-vars': ['error', { 
      'argsIgnorePattern': '^_',  // Ignore variables that start with underscore
      'varsIgnorePattern': '^_',
      'caughtErrorsIgnorePattern': '^_' // Specifically ignore caught errors named with underscore
    }]
  }
}; 