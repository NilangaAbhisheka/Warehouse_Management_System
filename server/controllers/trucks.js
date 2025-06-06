const Truck = require('../models/Truck');
const Route = require('../models/Route');
const User = require('../models/User');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');

// @desc    Get all trucks
// @route   GET /api/trucks
// @access  Private (owner, warehouse_manager)
exports.getTrucks = asyncHandler(async (req, res, _next) => {
  const trucks = await Truck.find()
    .populate('routeId', 'name startLocation.address endLocation.address')
    .populate('salesRepId', 'name email');

  res.status(200).json({
    success: true,
    count: trucks.length,
    data: trucks
  });
});

// @desc    Get single truck
// @route   GET /api/trucks/:id
// @access  Private (owner, warehouse_manager)
exports.getTruck = asyncHandler(async (req, res, next) => {
  const truck = await Truck.findById(req.params.id)
    .populate('routeId', 'name startLocation.address endLocation.address')
    .populate('salesRepId', 'name email');

  if (!truck) {
    return next(
      new ErrorResponse(`Truck not found with id of ${req.params.id}`, 404)
    );
  }

  res.status(200).json({
    success: true,
    data: truck
  });
});

// @desc    Create truck
// @route   POST /api/trucks
// @access  Private (owner, warehouse_manager)
exports.createTruck = asyncHandler(async (req, res, next) => {
  // Check if route exists
  const route = await Route.findById(req.body.routeId);
  if (!route) {
    return next(
      new ErrorResponse(`Route not found with id of ${req.body.routeId}`, 404)
    );
  }

  // Check if sales rep exists and is a sales rep
  const salesRep = await User.findById(req.body.salesRepId);
  if (!salesRep) {
    return next(
      new ErrorResponse(`User not found with id of ${req.body.salesRepId}`, 404)
    );
  }
  
  if (salesRep.role !== 'sales_rep') {
    return next(
      new ErrorResponse(`User must be a sales representative`, 400)
    );
  }

  // Handle document uploads if present
  const documents = {};
  if (req.files) {
    if (req.files.registration) {
      documents.registration = {
        path: req.files.registration[0].path,
        uploadedAt: Date.now()
      };
    }
    if (req.files.insurance) {
      documents.insurance = {
        path: req.files.insurance[0].path,
        uploadedAt: Date.now()
      };
    }
  }

  const truck = await Truck.create({
    ...req.body,
    documents
  });

  res.status(201).json({
    success: true,
    data: truck
  });
});

// @desc    Update truck
// @route   PUT /api/trucks/:id
// @access  Private (owner, warehouse_manager)
exports.updateTruck = asyncHandler(async (req, res, next) => {
  let truck = await Truck.findById(req.params.id);

  if (!truck) {
    return next(
      new ErrorResponse(`Truck not found with id of ${req.params.id}`, 404)
    );
  }

  // Check if route exists if routeId is being updated
  if (req.body.routeId) {
    const route = await Route.findById(req.body.routeId);
    if (!route) {
      return next(
        new ErrorResponse(`Route not found with id of ${req.body.routeId}`, 404)
      );
    }
  }

  // Check if sales rep exists and is a sales rep if salesRepId is being updated
  if (req.body.salesRepId) {
    const salesRep = await User.findById(req.body.salesRepId);
    if (!salesRep) {
      return next(
        new ErrorResponse(`User not found with id of ${req.body.salesRepId}`, 404)
      );
    }
  }

  // Update truck fields
  Object.assign(truck, req.body);

  await truck.save();

  res.status(200).json({
    success: true,
    data: truck
  });
});

// @desc    Delete truck
// @route   DELETE /api/trucks/:id
// @access  Private (owner, warehouse_manager)
exports.deleteTruck = asyncHandler(async (req, res, next) => {
  const truck = await Truck.findById(req.params.id);

  if (!truck) {
    return next(
      new ErrorResponse(`Truck not found with id of ${req.params.id}`, 404)
    );
  }

  await truck.deleteOne();

  res.status(200).json({
    success: true,
    data: {}
  });
});

// @desc    Upload or update truck documents
// @route   PUT /api/trucks/:id/documents
// @access  Private (owner, warehouse_manager)
exports.uploadDocument = asyncHandler(async (req, res, next) => {
  const truck = await Truck.findById(req.params.id);

  if (!truck) {
    return next(
      new ErrorResponse(`Truck not found with id of ${req.params.id}`, 404)
    );
  }

  if (!truck.documents) truck.documents = {};

  if (req.files) {
    if (req.files.registration) {
      truck.documents.registration = {
        path: req.files.registration[0].path,
        uploadedAt: Date.now()
      };
    }
    if (req.files.insurance) {
      truck.documents.insurance = {
        path: req.files.insurance[0].path,
        uploadedAt: Date.now()
      };
    }
  }

  await truck.save();

  res.status(200).json({
    success: true,
    data: truck
  });
});