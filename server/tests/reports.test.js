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
const SalesEntry = require('../models/SalesEntry');
const ProductReturn = require('../models/ProductReturn');
const DailyReport = require('../models/DailyReport');
const Customer = require('../models/Customer');

// Create Express app for testing
const app = express();
app.use(express.json());

// Import the reports routes
const reportsRoutes = require('../routes/reports');

// Apply middleware for testing - mock authentication
app.use((req, res, next) => {
  req.user = {
    id: null,
    role: null
  };
  next();
});

// Use reports routes
app.use('/api/reports', reportsRoutes);

// Setup JWT for testing
beforeAll(() => {
  // Set the JWT secret for testing
  process.env.JWT_SECRET = 'test-secret-key';
});

describe('Reports API Endpoints', () => {
  let admin, owner, salesRep, customer;
  let adminToken, ownerToken, salesRepToken;
  let product1, product2, truck, route, truckLoad;
  let dailyReport;

  // Setup test data before each test
  beforeEach(async () => {
    // Clear all collections
    await User.deleteMany({});
    await Product.deleteMany({});
    await Truck.deleteMany({});
    await Route.deleteMany({});
    await TruckLoad.deleteMany({});
    await SalesEntry.deleteMany({});
    await ProductReturn.deleteMany({});
    await DailyReport.deleteMany({});
    await Customer.deleteMany({});

    // Drop old productId index if it exists
    try {
      await Product.collection.dropIndex('productId_1');
    } catch (error) {
      // Ignore error if index doesn't exist
    }

    // Create users with unique emails
    admin = await User.create({
      name: 'Admin User',
      email: `admin-${Date.now()}@test.com`,
      password: 'password123',
      role: 'admin'
    });

    owner = await User.create({
      name: 'Owner User',
      email: `owner-${Date.now()}@test.com`,
      password: 'password123',
      role: 'owner'
    });

    salesRep = await User.create({
      name: 'Sales Rep',
      email: `sales-${Date.now()}@test.com`,
      password: 'password123',
      role: 'sales_rep'
    });

    // Create tokens
    adminToken = jwt.sign(
      { id: admin._id, role: admin.role },
      process.env.JWT_SECRET,
      { expiresIn: '30d' }
    );

    ownerToken = jwt.sign(
      { id: owner._id, role: owner.role },
      process.env.JWT_SECRET,
      { expiresIn: '30d' }
    );

    salesRepToken = jwt.sign(
      { id: salesRep._id, role: salesRep.role },
      process.env.JWT_SECRET,
      { expiresIn: '30d' }
    );

    // Create products
    product1 = await Product.create({
      name: 'Potato Chips',
      description: 'Classic salted potato chips',
      sku: `SNACK-001-${Date.now()}`,
      category: 'Snacks',
      price: 2.99,
      quantity: 500,
      unit: 'pcs',
      reorderPoint: 100,
      supplier: new mongoose.Types.ObjectId(),
      location: {
        warehouse: 'Main Warehouse',
        section: 'A',
        shelf: '1'
      }
    });

    product2 = await Product.create({
      name: 'Chocolate Bar',
      description: 'Milk chocolate bar',
      sku: `SNACK-002-${Date.now()}`,
      category: 'Snacks',
      price: 1.99,
      quantity: 750,
      unit: 'pcs',
      reorderPoint: 150,
      supplier: new mongoose.Types.ObjectId(),
      location: {
        warehouse: 'Main Warehouse',
        section: 'A',
        shelf: '2'
      }
    });

    // Create route
    route = await Route.create({
      name: `Test Route ${Date.now()}`,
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
      truckNumber: `Delivery Truck ${Date.now()}`,
      licensePlate: `ABC-${Date.now()}`,
      capacity: 5000,
      salesRepId: salesRep._id,
      routeId: route._id
    });

    // Create truck load
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    yesterday.setHours(0, 0, 0, 0);

    truckLoad = await TruckLoad.create({
      truckId: truck._id,
      salesRepId: salesRep._id,
      routeId: route._id,
      date: yesterday,
      status: 'completed',
      createdBy: admin._id
    });

    // Create customer
    customer = await Customer.create({
      customerId: `CUST-${Date.now()}`,
      shopName: `Test Shop ${Date.now()}`,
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

    // Create sales entries
    await SalesEntry.create({
      truckLoadId: truckLoad._id,
      productId: product1._id,
      customerId: customer._id,
      salesRepId: salesRep._id,
      quantity: 50,
      totalPrice: 149.50, // 50 * 2.99
      date: yesterday,
      price: 2.99,
      invoiceNumber: `INV-${Date.now()}-1`
    });

    await SalesEntry.create({
      truckLoadId: truckLoad._id,
      productId: product2._id,
      customerId: customer._id,
      salesRepId: salesRep._id,
      quantity: 30,
      totalPrice: 59.70, // 30 * 1.99
      date: yesterday,
      price: 1.99,
      invoiceNumber: `INV-${Date.now()}-2`
    });

    // Create product return
    await ProductReturn.create({
      truckLoadId: truckLoad._id,
      productId: product1._id,
      customerId: customer._id,
      salesRepId: salesRep._id,
      quantity: 5,
      reason: 'damaged',
      date: yesterday
    });

    // Create daily report
    dailyReport = await DailyReport.create({
      truckId: truck._id,
      date: yesterday,
      productsOut: 100, // 50 + 30 + 5 returned + 15 left (if you want to match exactly)
      sold: 80,         // 50 + 30
      returned: 5,      // 5
      revenue: 209.20,  // 149.50 + 59.70
      completedRoute: true,
      createdBy: salesRep._id
    });
  });

  describe('GET /api/reports/daily/:date', () => {
    it('should return daily sales report for admin', async () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const dateStr = yesterday.toISOString().split('T')[0]; // YYYY-MM-DD

      const res = await request(app)
        .get(`/api/reports/daily/${dateStr}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .set('x-auth-token', adminToken);

      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('dailyReport');
      expect(res.body).toHaveProperty('salesEntries');
      expect(res.body).toHaveProperty('returns');
      
      expect(res.body.dailyReport._id.toString()).toBe(dailyReport._id.toString());
      expect(res.body.dailyReport.revenue).toBe(209.20);
      expect(res.body.dailyReport.sold).toBe(80);
      expect(res.body.dailyReport.returned).toBe(5);
      
      expect(res.body.salesEntries).toHaveLength(2);
      expect(res.body.returns).toHaveLength(1);
    });

    it('should return daily sales report for owner', async () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const dateStr = yesterday.toISOString().split('T')[0]; // YYYY-MM-DD

      const res = await request(app)
        .get(`/api/reports/daily/${dateStr}`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .set('x-auth-token', ownerToken);

      expect(res.statusCode).toBe(200);
      expect(res.body.dailyReport.revenue).toBe(209.20);
    });

    it('should allow sales rep to access only their own reports', async () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const dateStr = yesterday.toISOString().split('T')[0]; // YYYY-MM-DD

      const res = await request(app)
        .get(`/api/reports/daily/${dateStr}`)
        .set('Authorization', `Bearer ${salesRepToken}`)
        .set('x-auth-token', salesRepToken);

      expect(res.statusCode).toBe(200);
      
      // Sales rep should only see their own data
      expect(res.body.dailyReport._id.toString()).toBe(dailyReport._id.toString());
      expect(res.body.salesEntries.every(entry => entry.salesRepId.toString() === salesRep._id.toString())).toBe(true);
    });
  });

  describe('GET /api/reports/inventory', () => {
    it('should return inventory status report', async () => {
      const res = await request(app)
        .get('/api/reports/inventory')
        .set('Authorization', `Bearer ${adminToken}`)
        .set('x-auth-token', adminToken);

      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('products');
      expect(res.body.products).toHaveLength(2);
      
      // Verify product details
      const potatoChips = res.body.products.find(p => p.name === 'Potato Chips');
      const chocolateBar = res.body.products.find(p => p.name === 'Chocolate Bar');
      
      expect(potatoChips).toBeDefined();
      expect(chocolateBar).toBeDefined();
      
      expect(potatoChips.quantity).toBe(500);
      expect(potatoChips.reorderPoint).toBe(100);
      expect(chocolateBar.quantity).toBe(750);
    });

    it('should include low stock flags in inventory report', async () => {
      // Update one product to be below reorder level
      await Product.findByIdAndUpdate(product1._id, { quantity: 50 });

      const res = await request(app)
        .get('/api/reports/inventory')
        .set('Authorization', `Bearer ${adminToken}`)
        .set('x-auth-token', adminToken);

      expect(res.statusCode).toBe(200);
      
      const potatoChips = res.body.products.find(p => p.name === 'Potato Chips');
      const chocolateBar = res.body.products.find(p => p.name === 'Chocolate Bar');
      
      expect(potatoChips.isLowStock).toBe(true);
      expect(chocolateBar.isLowStock).toBe(false);
    });

    it('should deny access to sales reps', async () => {
      const res = await request(app)
        .get('/api/reports/inventory')
        .set('Authorization', `Bearer ${salesRepToken}`)
        .set('x-auth-token', salesRepToken);

      expect(res.statusCode).toBe(403);
    });
  });

  describe('GET /api/reports/returns', () => {
    it('should return product returns report', async () => {
      const res = await request(app)
        .get('/api/reports/returns')
        .set('Authorization', `Bearer ${adminToken}`)
        .set('x-auth-token', adminToken);

      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('returns');
      expect(res.body.returns).toHaveLength(1);
      
      const returnEntry = res.body.returns[0];
      expect(returnEntry.productId._id.toString()).toBe(product1._id.toString());
      expect(returnEntry.quantity).toBe(5);
      expect(returnEntry.reason).toBe('damaged');
    });
  });

  describe('GET /api/reports/performance/:userId', () => {
    it('should return sales rep performance report', async () => {
      const res = await request(app)
        .get(`/api/reports/performance/${salesRep._id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .set('x-auth-token', adminToken);

      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('salesRep');
      expect(res.body).toHaveProperty('sales');
      expect(res.body).toHaveProperty('returns');
      expect(res.body).toHaveProperty('performance');
      
      expect(res.body.salesRep._id.toString()).toBe(salesRep._id.toString());
      expect(res.body.sales).toHaveLength(2);
      expect(res.body.returns).toHaveLength(1);
      
      // Performance metrics
      expect(res.body.performance).toHaveProperty('totalSales');
      expect(res.body.performance).toHaveProperty('totalRevenue');
      expect(res.body.performance).toHaveProperty('totalReturns');
      expect(res.body.performance).toHaveProperty('returnRate');
      
      expect(res.body.performance.totalSales).toBe(80);
      expect(res.body.performance.totalRevenue).toBe(209.20);
      expect(res.body.performance.totalReturns).toBe(5);
      expect(res.body.performance.returnRate).toBe(5);  // 5 returned out of 100 assigned = 5%
    });

    it('should allow sales reps to see only their own performance', async () => {
      const res = await request(app)
        .get(`/api/reports/performance/${salesRep._id}`)
        .set('Authorization', `Bearer ${salesRepToken}`)
        .set('x-auth-token', salesRepToken);

      expect(res.statusCode).toBe(200);
      expect(res.body.salesRep._id.toString()).toBe(salesRep._id.toString());
    });

    it('should not allow sales reps to see other reps performance', async () => {
      // Create another sales rep
      const anotherSalesRep = await User.create({
        name: 'Another Sales Rep',
        email: 'another@test.com',
        password: 'password123',
        role: 'sales_rep'
      });

      const anotherSalesRepToken = jwt.sign(
        { id: anotherSalesRep._id, role: anotherSalesRep.role },
        process.env.JWT_SECRET,
        { expiresIn: '30d' }
      );

      const res = await request(app)
        .get(`/api/reports/performance/${salesRep._id}`)
        .set('Authorization', `Bearer ${anotherSalesRepToken}`)
        .set('x-auth-token', anotherSalesRepToken);

      expect(res.statusCode).toBe(403);
    });
  });
}); 