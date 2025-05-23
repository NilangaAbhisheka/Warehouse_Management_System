const mongoose = require('mongoose');
const Route = require('../../models/Route');

// Clear the database between tests for this specific model
afterEach(async () => {
  await Route.deleteMany({});
});

describe('Route Model Tests', () => {
  it('should create a route with valid data', async () => {
    const routeData = {
      name: 'Test Route',
      startLocation: {
        type: 'Point',
        coordinates: [-118.2437, 34.0522],
        address: '123 Start St, Los Angeles, CA'
      },
      endLocation: {
        type: 'Point',
        coordinates: [-118.2500, 34.0548],
        address: '456 End Ave, Los Angeles, CA'
      },
      waypoints: [
        {
          type: 'Point',
          coordinates: [-118.2450, 34.0535],
          address: '789 Stop Blvd, Los Angeles, CA'
        }
      ],
      description: 'A test delivery route'
    };

    const route = new Route(routeData);
    const savedRoute = await route.save();

    // Verify saved data
    expect(savedRoute._id).toBeDefined();
    expect(savedRoute.name).toBe(routeData.name);
    expect(savedRoute.startLocation.coordinates).toEqual(routeData.startLocation.coordinates);
    expect(savedRoute.endLocation.address).toBe(routeData.endLocation.address);
    expect(savedRoute.waypoints.length).toBe(1);
    expect(savedRoute.description).toBe(routeData.description);
    expect(savedRoute.createdAt).toBeDefined();
  });

  it('should fail validation with missing required fields', async () => {
    const invalidRoute = new Route({
      // Missing name field
      startLocation: {
        type: 'Point',
        coordinates: [-118.2437, 34.0522],
        // Missing address
      },
      endLocation: {
        type: 'Point',
        coordinates: [-118.2500, 34.0548],
        address: '456 End Ave, Los Angeles, CA'
      }
    });

    let error;
    try {
      await invalidRoute.save();
    } catch (err) {
      error = err;
    }

    // Validation should fail
    expect(error).toBeDefined();
    expect(error.name).toBe('ValidationError');
    expect(error.errors.name).toBeDefined();
    expect(error.errors['startLocation.address']).toBeDefined();
  });

  it('should validate route name length', async () => {
    const longName = 'A'.repeat(101); // Create a string that's 101 characters long
    const routeWithLongName = new Route({
      name: longName,
      startLocation: {
        type: 'Point',
        coordinates: [-118.2437, 34.0522],
        address: '123 Start St, Los Angeles, CA'
      },
      endLocation: {
        type: 'Point',
        coordinates: [-118.2500, 34.0548],
        address: '456 End Ave, Los Angeles, CA'
      }
    });

    let error;
    try {
      await routeWithLongName.save();
    } catch (err) {
      error = err;
    }

    // Validation should fail for too long name
    expect(error).toBeDefined();
    expect(error.name).toBe('ValidationError');
    expect(error.errors.name).toBeDefined();
    expect(error.errors.name.message).toMatch(/Route name cannot be more than 100 characters/);
  });

  it('should handle multiple waypoints', async () => {
    const routeData = {
      name: 'Multi-Stop Route',
      startLocation: {
        type: 'Point',
        coordinates: [-118.2437, 34.0522],
        address: '123 Start St, Los Angeles, CA'
      },
      endLocation: {
        type: 'Point',
        coordinates: [-118.2500, 34.0548],
        address: '456 End Ave, Los Angeles, CA'
      },
      waypoints: [
        {
          type: 'Point',
          coordinates: [-118.2450, 34.0535],
          address: '789 Stop Blvd, Los Angeles, CA'
        },
        {
          type: 'Point',
          coordinates: [-118.2460, 34.0540],
          address: '101 Waypoint Dr, Los Angeles, CA'
        },
        {
          type: 'Point',
          coordinates: [-118.2470, 34.0545],
          address: '202 Checkpoint Ln, Los Angeles, CA'
        }
      ]
    };

    const route = new Route(routeData);
    const savedRoute = await route.save();

    // Verify all waypoints are saved
    expect(savedRoute.waypoints.length).toBe(3);
    expect(savedRoute.waypoints[0].address).toBe('789 Stop Blvd, Los Angeles, CA');
    expect(savedRoute.waypoints[1].address).toBe('101 Waypoint Dr, Los Angeles, CA');
    expect(savedRoute.waypoints[2].address).toBe('202 Checkpoint Ln, Los Angeles, CA');
  });

  it('should be able to query routes by location', async () => {
    // Create two routes
    await Route.create({
      name: 'LA Downtown Route',
      startLocation: {
        type: 'Point',
        coordinates: [-118.2437, 34.0522],
        address: '123 Downtown St, Los Angeles, CA'
      },
      endLocation: {
        type: 'Point',
        coordinates: [-118.2500, 34.0548],
        address: '456 Downtown Ave, Los Angeles, CA'
      }
    });

    await Route.create({
      name: 'Hollywood Route',
      startLocation: {
        type: 'Point',
        coordinates: [-118.3287, 34.0928],
        address: '123 Hollywood Blvd, Los Angeles, CA'
      },
      endLocation: {
        type: 'Point',
        coordinates: [-118.3300, 34.0932],
        address: '456 Hollywood Ave, Los Angeles, CA'
      }
    });

    // Find routes near downtown LA
    const nearDowntown = await Route.find({
      'startLocation.coordinates': {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [-118.2437, 34.0522]
          },
          $maxDistance: 1000 // meters
        }
      }
    });

    expect(nearDowntown.length).toBe(1);
    expect(nearDowntown[0].name).toBe('LA Downtown Route');

    // Find routes near Hollywood
    const nearHollywood = await Route.find({
      'startLocation.coordinates': {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [-118.3287, 34.0928]
          },
          $maxDistance: 1000 // meters
        }
      }
    });

    expect(nearHollywood.length).toBe(1);
    expect(nearHollywood[0].name).toBe('Hollywood Route');
  });
}); 