/* eslint-env jest */
// This file will be run before all tests

// Optional: Increase the default timeout to avoid issues with MongoDB Memory Server
jest.setTimeout(30000);

// Silence console during tests
const originalConsoleLog = console.log;
const originalConsoleError = console.error;
const originalConsoleWarn = console.warn;

// Comment out these lines if you want to see console output during tests
console.log = jest.fn();
console.error = jest.fn();
console.warn = jest.fn();

// Restore console after tests
afterAll(() => {
  console.log = originalConsoleLog;
  console.error = originalConsoleError;
  console.warn = originalConsoleWarn;
}); 