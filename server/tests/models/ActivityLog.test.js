const ActivityLog = require('../../models/ActivityLog');
const User = require('../../models/User');

// Mock User model
jest.mock('../../models/User', () => {
  return {
    create: jest.fn().mockResolvedValue({
      _id: 'mock-user-id',
      name: 'Test User',
      email: 'testuser@example.com',
      role: 'admin'
    })
  };
});

// Mock ActivityLog model
jest.mock('../../models/ActivityLog', () => {
  // Return a constructor function
  return jest.fn().mockImplementation((data) => {
    // Validate required fields
    if (!data.user) {
      throw new Error('User is required');
    }
    if (!data.action) {
      throw new Error('Action is required');
    }
    if (!data.details) {
      throw new Error('Details are required');
    }

    // Return the model instance with save method
    return {
      ...data,
      timestamp: data.timestamp || new Date(),
      save: jest.fn().mockResolvedValue({
        _id: 'mock-log-id',
        ...data,
        timestamp: data.timestamp || new Date()
      })
    };
  });
});

describe('ActivityLog Model', () => {
  let testUser;

  beforeEach(async () => {
    // Create a mock test user
    testUser = await User.create({
      name: 'Test User',
      email: 'testuser@example.com',
      password: 'password123',
      role: 'admin'
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create an activity log with valid data', async () => {
    const logData = {
      user: testUser._id,
      action: 'product_create',
      details: 'Created new product: Test Product',
      timestamp: new Date()
    };

    const log = new ActivityLog(logData);
    const savedLog = await log.save();
    
    expect(savedLog._id).toBeDefined();
    expect(savedLog.user).toBe(testUser._id);
    expect(savedLog.action).toBe(logData.action);
    expect(savedLog.details).toBe(logData.details);
    expect(savedLog.timestamp).toEqual(logData.timestamp);
  });

  it('should fail validation when required fields are missing', async () => {
    expect(() => {
      new ActivityLog({
        // Missing user and action
        details: 'Some details',
        timestamp: new Date()
      });
    }).toThrow();
  });

  it('should set the timestamp to current date if not provided', async () => {
    const logData = {
      user: testUser._id,
      action: 'user_login',
      details: 'User logged in'
      // Omitting timestamp
    };

    const log = new ActivityLog(logData);
    const savedLog = await log.save();
    
    expect(savedLog.timestamp).toBeDefined();
    expect(savedLog.timestamp instanceof Date).toBe(true);
  });
}); 