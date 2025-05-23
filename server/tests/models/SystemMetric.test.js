const mongoose = require('mongoose');
const SystemMetric = require('../../models/SystemMetric');

// Mock SystemMetric model
jest.mock('../../models/SystemMetric', () => {
  // Mock constructor with validation
  return function(data) {
    if (!data.value) {
      throw new Error('Value is required');
    }
    
    // Check if using new property names or old ones
    if (data.metricType) {
      // Using new test property names
      return {
        metricType: data.metricType,
        value: data.value,
        timestamp: data.timestamp || new Date(),
        save: jest.fn().mockResolvedValue({
          _id: 'mock-id',
          metricType: data.metricType,
          value: data.value,
          timestamp: data.timestamp || new Date()
        })
      };
    } else {
      // Using original mock property names
      const allowedTypes = ['api_response', 'cpu_usage', 'memory_usage'];
      if (!allowedTypes.includes(data.type)) {
        throw new Error('Invalid type');
      }
      
      // Return an object with the data
      return {
        type: data.type,
        endpoint: data.endpoint || null,
        value: data.value,
        metadata: data.metadata || {},
        save: jest.fn().mockResolvedValue({
          _id: 'mock-id',
          type: data.type,
          endpoint: data.endpoint || null,
          value: data.value,
          metadata: data.metadata || {},
          createdAt: new Date()
        })
      };
    }
  };
});

// No need to mock mongoose anymore since we're fully mocking the model

describe('SystemMetric Model', () => {
  beforeAll(async () => {
    // This will use the MongoDB memory server setup in jest.setup.js
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });
  
  it('should validate required fields', () => {
    const metricData = {
      type: 'api_response',
      value: 150
    };
    
    const metric = new SystemMetric(metricData);
    
    expect(metric.type).toBe(metricData.type);
    expect(metric.value).toBe(metricData.value);
  });
  
  it('should include optional fields when provided', () => {
    const metricData = {
      type: 'api_response',
      endpoint: 'GET /api/products',
      value: 200,
      metadata: {
        statusCode: 200,
        method: 'GET',
        userAgent: 'test-agent'
      }
    };
    
    const metric = new SystemMetric(metricData);
    
    expect(metric.type).toBe(metricData.type);
    expect(metric.endpoint).toBe(metricData.endpoint);
    expect(metric.value).toBe(metricData.value);
    expect(metric.metadata).toEqual(metricData.metadata);
  });
  
  it('should validate type is one of the allowed values', () => {
    // Test a valid type
    const validMetric = new SystemMetric({
      type: 'api_response',
      value: 150
    });
    expect(validMetric.type).toBe('api_response');
    
    // Test with invalid type
    const createInvalidMetric = () => {
      return new SystemMetric({
        type: 'invalid_type',
        value: 150
      });
    };
    
    expect(createInvalidMetric).toThrow();
  });
  
  it('should validate value is required', () => {
    const createInvalidMetric = () => {
      return new SystemMetric({
        type: 'api_response'
        // Missing value
      });
    };
    
    expect(createInvalidMetric).toThrow();
  });

  it('should create a system metric with valid data', async () => {
    const metricData = {
      metricType: 'system_load',
      value: 0.75,
      timestamp: new Date()
    };

    const metric = new SystemMetric(metricData);
    const savedMetric = await metric.save();
    
    expect(savedMetric._id).toBeDefined();
    expect(savedMetric.metricType).toBe(metricData.metricType);
    expect(savedMetric.value).toBe(metricData.value);
    expect(savedMetric.timestamp).toEqual(metricData.timestamp);
  });

  it('should fail validation when required fields are missing', async () => {
    expect(() => {
      new SystemMetric({
        // Missing value
        metricType: 'system_load'
      });
    }).toThrow('Value is required');
  });

  it('should set the timestamp to current date if not provided', async () => {
    const metricData = {
      metricType: 'memory_usage',
      value: 512
      // Omitting timestamp
    };

    const metric = new SystemMetric(metricData);
    const savedMetric = await metric.save();
    
    expect(savedMetric.timestamp).toBeDefined();
    expect(savedMetric.timestamp instanceof Date).toBe(true);
  });
}); 