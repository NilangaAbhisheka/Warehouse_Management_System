module.exports = {
  env: {
    node: true,
    commonjs: true,
    jest: true
  },
  globals: {
    describe: true,
    it: true,
    test: true,
    expect: true,
    beforeEach: true,
    afterEach: true,
    beforeAll: true,
    afterAll: true,
    jest: true
  },
  rules: {
    'no-undef': 'error',
    'no-unused-vars': 'warn'
  }
}; 