// Setup file for Jest tests
const mongoose = require('mongoose');
const { jest, beforeAll, afterAll, afterEach } = require('@jest/globals');

// Set environment variables for testing
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret';
process.env.MONGO_URI = 'mongodb://localhost:27017/warehouse_test';

// Mock the mongoose connect/disconnect functions
mongoose.connect = jest.fn().mockResolvedValue({});
mongoose.connection.close = jest.fn().mockResolvedValue(true);

// Mock collections for clearing between tests
mongoose.connection.collections = {
  users: { deleteMany: jest.fn().mockResolvedValue({}) },
  products: { deleteMany: jest.fn().mockResolvedValue({}) }
};

// Mock User model functions
jest.mock('../models/User', () => ({
  findOne: jest.fn().mockImplementation((query) => {
    if (query && query.email === 'test@example.com') {
      return {
        _id: 'mockuserid123',
        name: 'Test User',
        email: 'test@example.com',
        role: 'sales_rep',
        getSignedJwtToken: jest.fn().mockReturnValue('mockedtoken123'),
        matchPassword: jest.fn().mockResolvedValue(true)
      };
    }
    return null;
  }),
  findById: jest.fn().mockImplementation((id) => {
    if (id === 'mockuserid123') {
      return {
        _id: 'mockuserid123',
        name: 'Test User',
        email: 'test@example.com',
        role: 'sales_rep'
      };
    }
    return null;
  }),
  create: jest.fn().mockImplementation((userData) => {
    return {
      _id: 'mockuserid123',
      ...userData,
      getSignedJwtToken: jest.fn().mockReturnValue('mockedtoken123'),
      matchPassword: jest.fn().mockResolvedValue(true)
    };
  })
}));

// Mock Product model functions
jest.mock('../models/Product', () => ({
  find: jest.fn().mockResolvedValue([
    {
      _id: 'mockproductid1',
      productId: 'SNK001',
      name: 'Test Snack',
      category: 'Chips',
      price: 2.99,
      quantity: 100,
      unit: 'pcs',
      batchNumber: 'B001',
      reorderLevel: 20
    }
  ]),
  findById: jest.fn().mockResolvedValue({
    _id: 'mockproductid1',
    productId: 'SNK001',
    name: 'Test Snack',
    category: 'Chips',
    price: 2.99,
    quantity: 100,
    unit: 'pcs',
    batchNumber: 'B001',
    reorderLevel: 20
  }),
  create: jest.fn().mockImplementation((productData) => ({
    _id: 'mockproductid1',
    ...productData
  })),
  findByIdAndUpdate: jest.fn().mockImplementation((id, data) => ({
    _id: id,
    ...data
  })),
  countDocuments: jest.fn().mockResolvedValue(1),
  deleteOne: jest.fn().mockResolvedValue({ deletedCount: 1 })
}));

// Connect to the test database
beforeAll(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000,
      family: 4  // Force IPv4
    });
  } catch (err) {
    console.error('Error connecting to test database:', err);
    process.exit(1);
  }
});

// Clean up database between tests
afterEach(async () => {
  const collections = Object.values(mongoose.connection.collections);
  for (const collection of collections) {
    await collection.deleteMany({});
  }
});

// Close database connection after all tests
afterAll(async () => {
  await mongoose.connection.close();
}); 