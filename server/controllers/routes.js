const Route = require('../models/Route');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');

// @desc    Get all routes
// @route   GET /api/routes
// @access  Private (owner, warehouse_manager)
exports.getRoutes = asyncHandler(async (req, res, _next) => {
  const routes = await Route.find();

  res.status(200).json({
    success: true,
    count: routes.length,
    data: routes
  });
});

// @desc    Get single route
// @route   GET /api/routes/:id
// @access  Private (owner, warehouse_manager)
exports.getRoute = asyncHandler(async (req, res, next) => {
  const route = await Route.findById(req.params.id);

  if (!route) {
    return next(
      new ErrorResponse(`Route not found with id of ${req.params.id}`, 404)
    );
  }

  res.status(200).json({
    success: true,
    data: route
  });
});

// @desc    Create route
// @route   POST /api/routes
// @access  Private (owner, warehouse_manager)
exports.createRoute = asyncHandler(async (req, res, _next) => {
  const route = await Route.create(req.body);

  res.status(201).json({
    success: true,
    data: route
  });
});

// @desc    Update route
// @route   PUT /api/routes/:id
// @access  Private (owner, warehouse_manager)
exports.updateRoute = asyncHandler(async (req, res, next) => {
  let route = await Route.findById(req.params.id);

  if (!route) {
    return next(
      new ErrorResponse(`Route not found with id of ${req.params.id}`, 404)
    );
  }

  route = await Route.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });

  res.status(200).json({
    success: true,
    data: route
  });
});

// @desc    Delete route
// @route   DELETE /api/routes/:id
// @access  Private (owner, warehouse_manager)
exports.deleteRoute = asyncHandler(async (req, res, next) => {
  const route = await Route.findById(req.params.id);

  if (!route) {
    return next(
      new ErrorResponse(`Route not found with id of ${req.params.id}`, 404)
    );
  }

  // Check if any trucks are using this route
  const Truck = require('../models/Truck');
  const trucks = await Truck.find({ routeId: req.params.id });

  if (trucks.length > 0) {
    return next(
      new ErrorResponse(
        `Cannot delete route as it is assigned to ${trucks.length} truck(s)`,
        400
      )
    );
  }

  await route.deleteOne();

  res.status(200).json({
    success: true,
    data: {}
  });
}); 