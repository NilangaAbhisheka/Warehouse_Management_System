const request = require('supertest');
const mongoose = require('mongoose');
const express = require('express');
const jwt = require('jsonwebtoken');

// Models
const User = require('../models/User');
const Product = require('../models/Product');
const Truck = require('../models/Truck');
const Route = require('../models/Route');
const TruckLoad = require('../models/TruckLoad');
const ProductAssignment = require('../models/ProductAssignment');
const SalesEntry = require('../models/SalesEntry');
const ProductReturn = require('../models/ProductReturn');
const Customer = require('../models/Customer');

// Create Express app for testing
const app = express();
app.use(express.json());

// Import the sales routes
const salesRoutes = require('../routes/sales');
const returnsRoutes = require('../routes/returns');

// Apply middleware for testing - mock authentication
app.use((req, res, next) => {
  req.user = {
    id: null,
    role: null
  };
  next();
});

// Use sales routes
app.use('/api/sales', salesRoutes);
app.use('/api/returns', returnsRoutes);

// Setup JWT for testing
beforeAll(() => {
  // Set the JWT secret for testing
  process.env.JWT_SECRET = 'test-secret-key';
});

describe('Sales API Endpoints', () => {
  let salesRep, product, truck, route, truckLoad, productAssignment, customer;
  let salesRepToken, managerToken;

  // Setup test data before each test
  beforeEach(async () => {
    // Clear all collections
    await User.deleteMany({});
    await Product.deleteMany({});
    await Truck.deleteMany({});
    await Route.deleteMany({});
    await TruckLoad.deleteMany({});
    await ProductAssignment.deleteMany({});
    await SalesEntry.deleteMany({});
    await ProductReturn.deleteMany({});
    await Customer.deleteMany({});

    // Create users
    salesRep = await User.create({
      name: 'Sales Rep',
      email: 'sales@test.com',
      password: 'password123',
      role: 'sales_rep'
    });

    const manager = await User.create({
      name: 'Warehouse Manager',
      email: 'manager@test.com',
      password: 'password123',
      role: 'warehouse_manager'
    });

    // Create tokens
    salesRepToken = jwt.sign(
      { id: salesRep._id, role: salesRep.role },
      process.env.JWT_SECRET,
      { expiresIn: '30d' }
    );

    managerToken = jwt.sign(
      { id: manager._id, role: manager.role },
      process.env.JWT_SECRET,
      { expiresIn: '30d' }
    );

    // Create customer
    customer = await Customer.create({
      customerId: 'CUST-001',
      shopName: 'Test Shop',
      contactNumber1: '1234567890',
      address: {
        street: '123 Test St',
        city: 'Test City',
        state: 'Test State',
        postalCode: '12345'
      },
      location: {
        type: 'Point',
        coordinates: [-118.2437, 34.0522]
      }
    });

    // Create product
    product = await Product.create({
      name: 'Test Snack',
      description: 'A delicious test snack',
      sku: 'PROD-001',
      category: 'Snacks',
      price: 2.99,
      quantity: 1000,
      unit: 'pcs',
      reorderPoint: 100,
      supplier: new mongoose.Types.ObjectId(), // Mock supplier ID
      location: {
        warehouse: 'Main Warehouse',
        section: 'A1',
        shelf: 'S1'
      }
    });

    // Create route
    route = await Route.create({
      name: 'Test Route',
      startLocation: {
        type: 'Point',
        coordinates: [-118.2437, 34.0522],
        address: '123 Start St'
      },
      endLocation: {
        type: 'Point',
        coordinates: [-118.2500, 34.0548],
        address: '456 End Ave'
      }
    });

    // Create truck with required fields
    truck = await Truck.create({
      truckNumber: 'Delivery Truck 1',
      licensePlate: 'ABC-123',
      capacity: 5000,
      salesRepId: salesRep._id,
      routeId: route._id
    });

    // Create truck load for today
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    truckLoad = await TruckLoad.create({
      truckId: truck._id,
      salesRepId: salesRep._id,
      routeId: route._id,
      date: today,
      status: 'pending',
      createdBy: manager._id
    });

    // Assign product to truck load
    productAssignment = await ProductAssignment.create({
      truckLoadId: truckLoad._id,
      productId: product._id,
      quantity: 100,
      sold: 10,
      returned: 0,
      assignedBy: manager._id
    });
  });

  describe('GET /api/sales/today-assignment', () => {
    it('should return today\'s assignment for sales rep', async () => {
      const res = await request(app)
        .get('/api/sales/today-assignment')
        .set('Authorization', `Bearer ${salesRepToken}`)
        .set('x-auth-token', salesRepToken);

      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('truck');
      expect(res.body).toHaveProperty('route');
      expect(res.body).toHaveProperty('truckLoad');
      expect(res.body.truck._id.toString()).toBe(truck._id.toString());
      expect(res.body.route._id.toString()).toBe(route._id.toString());
      expect(res.body.truckLoad._id.toString()).toBe(truckLoad._id.toString());
      expect(res.body.truckLoad.products).toHaveLength(1);
      expect(res.body.truckLoad.products[0].productId._id.toString()).toBe(product._id.toString());
    });

    it('should deny access to non-sales rep users', async () => {
      const res = await request(app)
        .get('/api/sales/today-assignment')
        .set('Authorization', `Bearer ${managerToken}`)
        .set('x-auth-token', managerToken);

      expect(res.statusCode).toBe(403);
    });
  });

  describe('POST /api/sales/start-day', () => {
    it('should start the sales day', async () => {
      const res = await request(app)
        .post('/api/sales/start-day')
        .set('Authorization', `Bearer ${salesRepToken}`)
        .set('x-auth-token', salesRepToken);

      expect(res.statusCode).toBe(200);
      expect(res.body.truckLoad.status).toBe('in-progress');
    });
  });

  describe('POST /api/sales/record-sale', () => {
    it('should record a sale', async () => {
      // First start the day
      await request(app)
        .post('/api/sales/start-day')
        .set('Authorization', `Bearer ${salesRepToken}`)
        .set('x-auth-token', salesRepToken);

      // Then record a sale
      const saleData = {
        truckLoadId: truckLoad._id,
        productId: product._id,
        customerId: customer._id,
        quantity: 10,
        totalPrice: 29.90,
        timestamp: new Date(),
        date: new Date()
      };

      await request(app)
        .post('/api/sales/entries')
        .set('Authorization', `Bearer ${salesRepToken}`)
        .set('x-auth-token', salesRepToken)
        .send(saleData);

      // Then record a return
      const returnData = {
        truckLoadId: truckLoad._id,
        productId: product._id,
        quantity: 5,
        reason: 'damaged',
        customerId: customer._id
      };

      const res = await request(app)
        .post('/api/returns/entries')
        .set('Authorization', `Bearer ${salesRepToken}`)
        .set('x-auth-token', salesRepToken)
        .send(returnData);

      if (res.statusCode !== 201) {
        console.log('Error response:', res.body);
      }

      expect(res.statusCode).toBe(201);
      expect(res.body).toHaveProperty('_id');
      expect(res.body.quantity).toBe(5);
      expect(res.body.reason).toBe('damaged');
    });

    it('should prevent sales that exceed assigned quantity', async () => {
      // First start the day
      await request(app)
        .post('/api/sales/start-day')
        .set('Authorization', `Bearer ${salesRepToken}`)
        .set('x-auth-token', salesRepToken);

      // Try to record a sale with quantity exceeding assigned amount
      const saleData = {
        truckLoadId: truckLoad._id,
        productId: product._id,
        customerId: customer._id,
        quantity: 150,
        totalPrice: 448.50,
        timestamp: new Date(),
        date: new Date()
      };

      const res = await request(app)
        .post('/api/sales/entries')
        .set('Authorization', `Bearer ${salesRepToken}`)
        .set('x-auth-token', salesRepToken)
        .send(saleData);

      expect(res.statusCode).toBe(400);
      expect(res.body.msg).toMatch(/not enough inventory/i);
    });
  });

  describe('Record Return', () => {
    it('should record a product return', async () => {
      const returnData = {
        truckLoadId: truckLoad._id,
        productId: product._id,
        quantity: 2,
        customerId: customer._id,
        reason: 'damaged',
        customReason: 'Product was damaged during delivery'
      };

      const res = await request(app)
        .post('/api/returns/entries')
        .set('Authorization', `Bearer ${salesRepToken}`)
        .set('x-auth-token', salesRepToken)
        .send(returnData);

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('_id');
      expect(res.body).toHaveProperty('truckLoadId', truckLoad._id.toString());
      expect(res.body).toHaveProperty('productId');
      expect(res.body.customerId).toHaveProperty('_id', customer._id.toString());
      expect(res.body).toHaveProperty('salesRepId', salesRep._id.toString());
      expect(res.body).toHaveProperty('quantity', 2);
      expect(res.body).toHaveProperty('reason', 'damaged');
      expect(res.body).toHaveProperty('customReason', 'Product was damaged during delivery');
      expect(res.body).toHaveProperty('status', 'pending');
      expect(res.body).toHaveProperty('invoiceNumber');
      expect(res.body).toHaveProperty('date');
      expect(res.body).toHaveProperty('createdAt');
    });

    it('should not allow return without required fields', async () => {
      const res = await request(app)
        .post('/api/returns/entries')
        .set('Authorization', `Bearer ${salesRepToken}`)
        .send({});

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('errors');
    });

    it('should not allow return with invalid reason', async () => {
      const returnData = {
        truckLoadId: truckLoad._id,
        productId: product._id,
        quantity: 2,
        customerId: customer._id,
        reason: 'invalid_reason'
      };

      const res = await request(app)
        .post('/api/returns/entries')
        .set('Authorization', `Bearer ${salesRepToken}`)
        .send(returnData);

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('errors');
    });

    it('should require customReason when reason is other', async () => {
      const returnData = {
        truckLoadId: truckLoad._id,
        productId: product._id,
        quantity: 2,
        customerId: customer._id,
        reason: 'other'
      };

      const res = await request(app)
        .post('/api/returns/entries')
        .set('Authorization', `Bearer ${salesRepToken}`)
        .send(returnData);

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('errors');
    });
  });

  describe('POST /api/sales/end-day', () => {
    it('should end the sales day and generate a daily report', async () => {
      // First start the day
      await request(app)
        .post('/api/sales/start-day')
        .set('Authorization', `Bearer ${salesRepToken}`)
        .set('x-auth-token', salesRepToken);

      // Record a sale
      const saleData = {
        truckLoadId: truckLoad._id,
        productId: product._id,
        customerId: customer._id,
        quantity: 10,
        totalPrice: 29.90,
        timestamp: new Date(),
        date: new Date()
      };

      await request(app)
        .post('/api/sales/entries')
        .set('Authorization', `Bearer ${salesRepToken}`)
        .set('x-auth-token', salesRepToken)
        .send(saleData);

      // End the day
      const res = await request(app)
        .post('/api/sales/end-day')
        .set('Authorization', `Bearer ${salesRepToken}`)
        .set('x-auth-token', salesRepToken);

      expect(res.statusCode).toBe(200);
      expect(res.body.truckLoad.status).toBe('completed');
      expect(res.body).toHaveProperty('dailyReport');
      expect(res.body).toHaveProperty('salesSummary');
    });
  });
}); 