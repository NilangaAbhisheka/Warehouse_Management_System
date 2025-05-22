const request = require('supertest');
const mongoose = require('mongoose');
const User = require('../models/User');
const Product = require('../models/Product');
const app = require('../server');

describe('Products API', () => {
  // Test user data with warehouse manager role
  const testUser = {
    name: 'Warehouse Manager',
    email: 'warehouse@example.com',
    password: 'password123',
    role: 'warehouse_manager'
  };

  // Test product data
  const testProduct = {
    productId: 'SNK001',
    name: 'Test Snack',
    category: 'Chips',
    price: 2.99,
    quantity: 100,
    unit: 'pcs',
    batchNumber: 'B001',
    reorderLevel: 20
  };
  
  let token;
  let productId;

  // Set up before tests
  beforeAll(async () => {
    // Create test user
    const user = await User.create(testUser);
    token = user.getSignedJwtToken();
  });

  // Clean up after tests
  afterAll(async () => {
    await User.deleteMany({});
    await Product.deleteMany({});
  });

  // Clear products collection before each test
  beforeEach(async () => {
    await Product.deleteMany({});
  });

  describe('GET /api/products', () => {
    it('should get all products', async () => {
      // Create test products
      await Product.create(testProduct);
      await Product.create({
        ...testProduct,
        productId: 'SNK002',
        name: 'Another Snack'
      });

      const res = await request(app)
        .get('/api/products')
        .set('Authorization', `Bearer ${token}`);
      
      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(2);
      expect(res.body.data[0]).toHaveProperty('name');
      expect(res.body.data[0]).toHaveProperty('price');
    });

    it('should filter products by search term', async () => {
      // Create test products
      await Product.create(testProduct);
      await Product.create({
        ...testProduct,
        productId: 'SNK002',
        name: 'Chocolate Bar'
      });

      const res = await request(app)
        .get('/api/products?search=Chocolate')
        .set('Authorization', `Bearer ${token}`);
      
      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].name).toBe('Chocolate Bar');
    });
  });

  describe('POST /api/products', () => {
    it('should create a new product', async () => {
      const res = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${token}`)
        .send(testProduct);
      
      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('_id');
      expect(res.body.data).toHaveProperty('name', testProduct.name);
      expect(res.body.data).toHaveProperty('price', testProduct.price);
      
      // Save product ID for later tests
      productId = res.body.data._id;
    });

    it('should validate required fields', async () => {
      const res = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${token}`)
        .send({
          name: 'Incomplete Product',
          // Missing required fields
        });
      
      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('GET /api/products/:id', () => {
    it('should get a single product by ID', async () => {
      // Create a product first
      const product = await Product.create(testProduct);
      
      const res = await request(app)
        .get(`/api/products/${product._id}`)
        .set('Authorization', `Bearer ${token}`);
      
      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('name', testProduct.name);
      expect(res.body.data).toHaveProperty('productId', testProduct.productId);
    });

    it('should return 404 for non-existent product', async () => {
      const nonExistentId = new mongoose.Types.ObjectId();
      
      const res = await request(app)
        .get(`/api/products/${nonExistentId}`)
        .set('Authorization', `Bearer ${token}`);
      
      expect(res.statusCode).toBe(404);
      expect(res.body.success).toBe(false);
    });
  });

  describe('PUT /api/products/:id', () => {
    it('should update a product', async () => {
      // Create a product first
      const product = await Product.create(testProduct);
      
      const updateData = {
        name: 'Updated Snack Name',
        price: 3.99
      };
      
      const res = await request(app)
        .put(`/api/products/${product._id}`)
        .set('Authorization', `Bearer ${token}`)
        .send(updateData);
      
      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('name', updateData.name);
      expect(res.body.data).toHaveProperty('price', updateData.price);
      // Original fields should remain
      expect(res.body.data).toHaveProperty('productId', testProduct.productId);
    });
  });

  describe('DELETE /api/products/:id', () => {
    it('should delete a product', async () => {
      // Create a product first
      const product = await Product.create(testProduct);
      
      const res = await request(app)
        .delete(`/api/products/${product._id}`)
        .set('Authorization', `Bearer ${token}`);
      
      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      
      // Verify product is deleted
      const findResult = await Product.findById(product._id);
      expect(findResult).toBeNull();
    });
  });
}); 