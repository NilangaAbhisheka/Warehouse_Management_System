/* eslint-env jest */
// This file will be run before all tests
const mongoose = require('mongoose');

// Increase the default timeout to 60 seconds
jest.setTimeout(60000);

// Setup MongoDB connection before all tests
beforeAll(async () => {
  try {
    // Connect to MongoDB using explicit IPv4 address
    await mongoose.connect('mongodb://127.0.0.1:27017/warehouse-test', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    // Wait for the connection to be established
    await mongoose.connection.asPromise();
  } catch (error) {
    console.error('Error connecting to MongoDB:', error);
    throw error;
  }
});

// Close connection after all tests
afterAll(async () => {
  try {
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.close();
    }
  } catch (error) {
    console.error('Error closing MongoDB connection:', error);
    throw error;
  }
});

// Clear all collections after each test
afterEach(async () => {
  try {
    if (mongoose.connection.readyState === 1) {
      const collections = mongoose.connection.collections;
      for (const key in collections) {
        const collection = collections[key];
        await collection.deleteMany({});
      }
    }
  } catch (error) {
    console.error('Error clearing collections:', error);
    throw error;
  }
});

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