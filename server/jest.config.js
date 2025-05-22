module.exports = {
  testEnvironment: 'node',
  testTimeout: 60000,
  setupFilesAfterEnv: ['./jest.setup.js'],
  verbose: true,
  coveragePathIgnorePatterns: [
    '/node_modules/',
    '/tests/'
  ]
}; 