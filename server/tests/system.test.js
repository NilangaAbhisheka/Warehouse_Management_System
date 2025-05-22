const request = require('supertest');
const app = require('../server');

// Mock auth middleware to simulate admin/regular users
jest.mock('../middleware/auth', () => ({
  protect: (req, res, next) => {
    // No token = unauthorized
    if (!req.headers.authorization) {
      return res.status(401).json({ msg: 'No token, authorization denied' });
    }

    const token = req.headers.authorization.split(' ')[1];
    
    // Simulate different user roles based on token
    if (token === 'admin-token') {
      req.user = { id: 'admin-id', role: 'admin' };
    } else if (token === 'regular-token') {
      req.user = { id: 'regular-id', role: 'warehouse_manager' };
    } else {
      return res.status(401).json({ msg: 'Token is not valid' });
    }
    
    next();
  },
  authorize: (...roles) => (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ msg: 'No user found, authorization denied' });
    }
    
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ msg: 'Not authorized for this route' });
    }
    
    next();
  }
}));

// Simplified test suite focusing on authorization
describe('System Management API Authorization', () => {
  describe('System Status Endpoint', () => {
    test('should return 401 if not authenticated', async () => {
      const res = await request(app).get('/api/system/status');
      expect(res.statusCode).toEqual(401);
    });
    
    test('should return 403 if not an admin', async () => {
      const res = await request(app)
        .get('/api/system/status')
        .set('Authorization', 'Bearer regular-token');
      
      expect(res.statusCode).toEqual(403);
    });
    
    test('should return 200 for admin', async () => {
      const res = await request(app)
        .get('/api/system/status')
        .set('Authorization', 'Bearer admin-token');
      
      expect(res.statusCode).toEqual(200);
    });
  });
  
  describe('System Backup Endpoint', () => {
    test('should return 401 if not authenticated', async () => {
      const res = await request(app).post('/api/system/backup');
      expect(res.statusCode).toEqual(401);
    });
    
    test('should return 403 if not an admin', async () => {
      const res = await request(app)
        .post('/api/system/backup')
        .set('Authorization', 'Bearer regular-token');
      
      expect(res.statusCode).toEqual(403);
    });
  });
  
  describe('System Backups Listing Endpoint', () => {
    test('should return 401 if not authenticated', async () => {
      const res = await request(app).get('/api/system/backups');
      expect(res.statusCode).toEqual(401);
    });
    
    test('should return 403 if not an admin', async () => {
      const res = await request(app)
        .get('/api/system/backups')
        .set('Authorization', 'Bearer regular-token');
      
      expect(res.statusCode).toEqual(403);
    });
  });
}); 