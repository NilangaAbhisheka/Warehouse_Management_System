const mongoose = require('mongoose');
const TruckLoad = require('../../models/TruckLoad');
const User = require('../../models/User');
const Truck = require('../../models/Truck');
const Route = require('../../models/Route');

describe('TruckLoad Model Tests', () => {
  let truck, salesRep, route, admin;

  // Create test dependencies before each test
  beforeEach(async () => {
    // Clear previous data
    await TruckLoad.deleteMany({});
    await User.deleteMany({});
    await Truck.deleteMany({});
    await Route.deleteMany({});

    // Create a sales rep user
    salesRep = await User.create({
      name: 'Test Sales Rep',
      email: 'salesrep@test.com',
      password: 'password123',
      role: 'sales_rep'
    });

    // Create an admin user
    admin = await User.create({
      name: 'Test Admin',
      email: 'admin@test.com',
      password: 'admin123',
      role: 'admin'
    });

    // Create a route
    route = await Route.create({
      name: 'Test Route',
      startLocation: {
        type: 'Point',
        coordinates: [-118.2437, 34.0522], // Fix: Swap lat/long to [long, lat] format
        address: '123 Start St'
      },
      endLocation: {
        type: 'Point',
        coordinates: [-118.2500, 34.0548], // Fix: Swap lat/long to [long, lat] format
        address: '456 End Ave'
      }
    });

    // Create a truck with all required fields
    truck = await Truck.create({
      truckNumber: 'Truck-1',
      licensePlate: 'ABC-123',
      capacity: 2000,
      salesRepId: salesRep._id,
      routeId: route._id
    });
  });

  it('should create a truck load with valid data', async () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const truckLoadData = {
      truckId: truck._id,
      salesRepId: salesRep._id,
      routeId: route._id,
      date: tomorrow,
      status: 'pending',
      notes: 'Test truck load assignment',
      createdBy: admin._id
    };

    const truckLoad = new TruckLoad(truckLoadData);
    const savedTruckLoad = await truckLoad.save();

    // Verify saved data
    expect(savedTruckLoad._id).toBeDefined();
    expect(savedTruckLoad.truckId.toString()).toBe(truck._id.toString());
    expect(savedTruckLoad.salesRepId.toString()).toBe(salesRep._id.toString());
    expect(savedTruckLoad.routeId.toString()).toBe(route._id.toString());
    expect(savedTruckLoad.date.toISOString().split('T')[0]).toBe(tomorrow.toISOString().split('T')[0]);
    expect(savedTruckLoad.status).toBe('pending');
    expect(savedTruckLoad.notes).toBe('Test truck load assignment');
    expect(savedTruckLoad.createdBy.toString()).toBe(admin._id.toString());
    expect(savedTruckLoad.createdAt).toBeDefined();
  });

  it('should not allow missing required fields', async () => {
    const invalidTruckLoad = new TruckLoad({
      // Missing truckId
      salesRepId: salesRep._id,
      routeId: route._id,
      // Missing date
      createdBy: admin._id
    });

    let error;
    try {
      await invalidTruckLoad.save();
    } catch (err) {
      error = err;
    }

    // Validation should fail
    expect(error).toBeDefined();
    expect(error.name).toBe('ValidationError');
    expect(error.errors.truckId).toBeDefined();
    expect(error.errors.date).toBeDefined();
  });

  it('should enforce status enum values', async () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const invalidStatusTruckLoad = new TruckLoad({
      truckId: truck._id,
      salesRepId: salesRep._id,
      routeId: route._id,
      date: tomorrow,
      status: 'invalid-status', // Invalid status
      createdBy: admin._id
    });

    let error;
    try {
      await invalidStatusTruckLoad.save();
    } catch (err) {
      error = err;
    }

    // Validation should fail for invalid status
    expect(error).toBeDefined();
    expect(error.name).toBe('ValidationError');
    expect(error.errors.status).toBeDefined();
  });

  it('should enforce unique truck assignment for a specific date', async () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    // Create first truck load
    await TruckLoad.create({
      truckId: truck._id,
      salesRepId: salesRep._id,
      routeId: route._id,
      date: tomorrow,
      status: 'pending',
      createdBy: admin._id
    });

    // Attempt to create second truck load with same truck and date
    const duplicateTruckLoad = new TruckLoad({
      truckId: truck._id,
      salesRepId: salesRep._id,
      routeId: route._id,
      date: tomorrow,
      status: 'pending',
      createdBy: admin._id
    });

    let error;
    try {
      await duplicateTruckLoad.save();
    } catch (err) {
      error = err;
    }

    // Validation should fail due to unique index constraint
    expect(error).toBeDefined();
    expect(error.name).toBe('MongoServerError');
    expect(error.code).toBe(11000); // Duplicate key error
  });

  it('should allow assignment of the same truck on different dates', async () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const dayAfterTomorrow = new Date();
    dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 2);
    
    // Create first truck load for tomorrow
    await TruckLoad.create({
      truckId: truck._id,
      salesRepId: salesRep._id,
      routeId: route._id,
      date: tomorrow,
      status: 'pending',
      createdBy: admin._id
    });

    // Create second truck load for day after tomorrow (should succeed)
    const secondTruckLoad = new TruckLoad({
      truckId: truck._id,
      salesRepId: salesRep._id,
      routeId: route._id,
      date: dayAfterTomorrow,
      status: 'pending',
      createdBy: admin._id
    });

    const savedSecondTruckLoad = await secondTruckLoad.save();
    
    // This should succeed
    expect(savedSecondTruckLoad._id).toBeDefined();
    expect(savedSecondTruckLoad.date.toISOString().split('T')[0]).toBe(dayAfterTomorrow.toISOString().split('T')[0]);
  });

  it('should update status from pending to in-progress to completed', async () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    // Create truck load with pending status
    const truckLoad = await TruckLoad.create({
      truckId: truck._id,
      salesRepId: salesRep._id,
      routeId: route._id,
      date: tomorrow,
      status: 'pending',
      createdBy: admin._id
    });

    // Update to in-progress
    truckLoad.status = 'in-progress';
    let updatedTruckLoad = await truckLoad.save();
    expect(updatedTruckLoad.status).toBe('in-progress');

    // Update to completed
    updatedTruckLoad.status = 'completed';
    updatedTruckLoad = await updatedTruckLoad.save();
    expect(updatedTruckLoad.status).toBe('completed');
  });
}); 