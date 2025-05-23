/* eslint-env jest */
// This file will be run before all tests
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

// Create a MongoDB memory server instance
let mongoServer;

// Setup MongoDB Memory Server before all tests
beforeAll(async () => {
  // Create an instance of MongoDB Memory Server
  mongoServer = await MongoMemoryServer.create();
  const mongoUri = mongoServer.getUri();

  // Connect to the in-memory database
  await mongoose.connect(mongoUri, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });
});

// Close connection and stop MongoDB Memory Server after all tests
afterAll(async () => {
  await mongoose.connection.close();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

// Clear all collections after each test
afterEach(async () => {
  if (mongoose.connection.readyState === 1) {
    const collections = mongoose.connection.collections;
    for (const key in collections) {
      const collection = collections[key];
      await collection.deleteMany({});
    }
  }
});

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