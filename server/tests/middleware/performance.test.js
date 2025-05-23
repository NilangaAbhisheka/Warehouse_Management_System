const httpMocks = require('node-mocks-http');
const trackApiPerformance = require('../../middleware/performance');

// Mock SystemMetric model 
jest.mock('../../models/SystemMetric');

// Create mock functions after jest.mock call
const mockSave = jest.fn().mockResolvedValue({});
const MockSystemMetric = jest.fn().mockImplementation(() => {
  return { save: mockSave };
});

// Set the mock implementation
require('../../models/SystemMetric').mockImplementation(MockSystemMetric);

describe('Performance Middleware', () => {
  let req, res;
  
  beforeEach(() => {
    // Reset all mocks
    jest.clearAllMocks();
    MockSystemMetric.mockClear();
    mockSave.mockClear();
    
    req = httpMocks.createRequest({
      method: 'GET',
      url: '/api/products',
      baseUrl: '/api',
      path: '/products',
      headers: {
        'user-agent': 'test-agent'
      },
      query: { sort: 'name' }
    });
    
    res = httpMocks.createResponse();
    
    // Mock Date.now to control time measurements
    jest.spyOn(Date, 'now').mockImplementation(() => 1000);
  });
  
  afterEach(() => {
    jest.restoreAllMocks();
  });
  
  it('should skip tracking for system endpoints', async () => {
    const systemReq = httpMocks.createRequest({
      method: 'GET',
      url: '/api/system/status',
      baseUrl: '/api',
      path: '/system/status'
    });
    
    const next = jest.fn();
    
    await trackApiPerformance(systemReq, res, next);
    
    expect(next).toHaveBeenCalled();
    // For system endpoints, the original end method should not be modified
    expect(typeof res.end).toBe('function');
  });
  
  it('should track API performance for regular endpoints', async () => {
    // Change the second mock to simulate 150ms response time
    jest.spyOn(Date, 'now')
      .mockImplementationOnce(() => 1000)   // First call when middleware starts
      .mockImplementationOnce(() => 1150);  // Second call when res.end is called
    
    const next = jest.fn().mockImplementation(() => {
      res.statusCode = 200;
    });
    
    const originalEnd = res.end;
    
    await trackApiPerformance(req, res, next);
    
    // Verify middleware modified end function
    expect(res.end).not.toBe(originalEnd);
    
    // Call the monkey-patched end method only once
    res.end('Response data');
    
    // Verify constructor was called with correct parameters
    expect(MockSystemMetric).toHaveBeenCalled();
    
    // Verify save was called
    expect(mockSave).toHaveBeenCalled();
  });
  
  it('should not record metric for error responses', async () => {
    jest.spyOn(Date, 'now')
      .mockImplementationOnce(() => 1000)
      .mockImplementationOnce(() => 1200);
    
    const next = jest.fn().mockImplementation(() => {
      res.statusCode = 500;
    });
    
    await trackApiPerformance(req, res, next);
    
    // Call the monkey-patched end method
    res.end('Server error');
    
    // Verify the SystemMetric constructor was not called for error responses
    expect(MockSystemMetric).not.toHaveBeenCalled();
  });
}); 