const TruckLoad = require('../models/TruckLoad');
const ProductAssignment = require('../models/ProductAssignment');
const Truck = require('../models/Truck');
const User = require('../models/User');
const Route = require('../models/Route');
const Product = require('../models/Product');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');

// @desc    Get all truck loads
// @route   GET /api/truckloads
// @access  Private (owner, warehouse_manager)
exports.getTruckLoads = asyncHandler(async (req, res, _next) => {
  // Create query builder
  let query;

  // Copy req.query
  const reqQuery = { ...req.query };

  // Fields to exclude from matching
  const removeFields = ['select', 'sort', 'page', 'limit'];

  // Remove excluded fields from reqQuery
  removeFields.forEach(param => delete reqQuery[param]);

  // Create query string
  let queryStr = JSON.stringify(reqQuery);

  // Create operators ($gt, $gte, etc)
  queryStr = queryStr.replace(/\b(gt|gte|lt|lte|in)\b/g, match => `$${match}`);

  // Find resource
  query = TruckLoad.find(JSON.parse(queryStr))
    .populate('truckId', 'truckNumber')
    .populate('salesRepId', 'name email')
    .populate('routeId', 'name')
    .populate('createdBy', 'name');

  // Select fields
  if (req.query.select) {
    const fields = req.query.select.split(',').join(' ');
    query = query.select(fields);
  }

  // Sort
  if (req.query.sort) {
    const sortBy = req.query.sort.split(',').join(' ');
    query = query.sort(sortBy);
  } else {
    query = query.sort('-date');
  }

  // Pagination
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 25;
  const startIndex = (page - 1) * limit;
  const endIndex = page * limit;
  const total = await TruckLoad.countDocuments(JSON.parse(queryStr));

  query = query.skip(startIndex).limit(limit);

  // Execute query
  const truckLoads = await query;

  // Pagination result
  const pagination = {};

  if (endIndex < total) {
    pagination.next = {
      page: page + 1,
      limit
    };
  }

  if (startIndex > 0) {
    pagination.prev = {
      page: page - 1,
      limit
    };
  }

  res.status(200).json({
    success: true,
    count: truckLoads.length,
    pagination,
    data: truckLoads
  });
});

// @desc    Get single truck load
// @route   GET /api/truckloads/:id
// @access  Private (owner, warehouse_manager, assigned sales_rep)
exports.getTruckLoad = asyncHandler(async (req, res, next) => {
  const truckLoad = await TruckLoad.findById(req.params.id)
    .populate('truckId', 'truckNumber')
    .populate('salesRepId', 'name email')
    .populate('routeId', 'name startLocation endLocation waypoints')
    .populate('createdBy', 'name');

  if (!truckLoad) {
    return next(
      new ErrorResponse(`Truck load not found with id of ${req.params.id}`, 404)
    );
  }

  // Check permissions - only managers, owners, or the assigned sales rep can view
  if (
    req.user.role !== 'owner' &&
    req.user.role !== 'warehouse_manager' &&
    req.user.role !== 'admin' &&
    truckLoad.salesRepId._id.toString() !== req.user.id
  ) {
    return next(
      new ErrorResponse('Not authorized to access this truck load', 403)
    );
  }

  // Get product assignments for this truck load
  const productAssignments = await ProductAssignment.find({
    truckLoadId: req.params.id
  }).populate('productId', 'name price description');

  res.status(200).json({
    success: true,
    data: {
      truckLoad,
      products: productAssignments
    }
  });
});

// @desc    Create truck load with product assignments
// @route   POST /api/truckloads
// @access  Private (warehouse_manager)
exports.createTruckLoad = asyncHandler(async (req, res, next) => {
  // Only warehouse managers can create truck loads
  if (req.user.role !== 'warehouse_manager' && req.user.role !== 'admin') {
    return next(
      new ErrorResponse('Not authorized to create truck loads', 403)
    );
  }

  const { truckId, salesRepId, routeId, date, products, notes } = req.body;

  // Check if truck exists
  const truck = await Truck.findById(truckId);
  if (!truck) {
    return next(new ErrorResponse(`Truck not found with id of ${truckId}`, 404));
  }

  // Check if sales rep exists and is a sales rep
  const salesRep = await User.findById(salesRepId);
  if (!salesRep) {
    return next(
      new ErrorResponse(`User not found with id of ${salesRepId}`, 404)
    );
  }
  if (salesRep.role !== 'sales_rep') {
    return next(new ErrorResponse(`User must be a sales representative`, 400));
  }

  // Check if route exists
  const route = await Route.findById(routeId);
  if (!route) {
    return next(new ErrorResponse(`Route not found with id of ${routeId}`, 404));
  }

  // Check if the truck is already assigned for the given date
  const existingLoad = await TruckLoad.findOne({
    truckId,
    date: new Date(date)
  });

  if (existingLoad) {
    return next(
      new ErrorResponse(
        `Truck is already assigned for the specified date`,
        400
      )
    );
  }

  // Create the truck load
  const truckLoad = await TruckLoad.create({
    truckId,
    salesRepId,
    routeId,
    date,
    notes,
    createdBy: req.user.id
  });

  // Validate and create product assignments
  if (!products || !Array.isArray(products) || products.length === 0) {
    return next(new ErrorResponse('Please add at least one product', 400));
  }

  const productAssignments = [];

  for (const product of products) {
    // Check if product exists
    const productExists = await Product.findById(product.productId);
    if (!productExists) {
      return next(
        new ErrorResponse(
          `Product not found with id of ${product.productId}`,
          404
        )
      );
    }

    // Validate quantity
    if (!product.quantity || product.quantity < 1) {
      return next(
        new ErrorResponse(
          `Please provide a valid quantity for product ${productExists.name}`,
          400
        )
      );
    }

    // Check if product is already assigned to this truck load
    let productAssignment = await ProductAssignment.findOne({
      truckLoadId: truckLoad._id,
      productId: product.productId
    });

    if (productAssignment) {
      // Update quantity if product is already assigned
      productAssignment.quantity += product.quantity;
      await productAssignment.save();
    } else {
      // Create new product assignment if not already assigned
      productAssignment = await ProductAssignment.create({
        truckLoadId: truckLoad._id,
        productId: product.productId,
        quantity: product.quantity
      });
    }

    productAssignments.push(productAssignment);
  }

  res.status(201).json({
    success: true,
    data: {
      truckLoad,
      products: productAssignments
    }
  });
});

// @desc    Update truck load
// @route   PUT /api/truckloads/:id
// @access  Private (warehouse_manager)
exports.updateTruckLoad = asyncHandler(async (req, res, next) => {
  // Only warehouse managers can update truck loads
  if (req.user.role !== 'warehouse_manager' && req.user.role !== 'admin') {
    return next(
      new ErrorResponse('Not authorized to update truck loads', 403)
    );
  }

  let truckLoad = await TruckLoad.findById(req.params.id);

  if (!truckLoad) {
    return next(
      new ErrorResponse(`Truck load not found with id of ${req.params.id}`, 404)
    );
  }

  // Don't allow changing createdBy
  delete req.body.createdBy;

  // If changing the truck or date, check for conflicts
  if ((req.body.truckId && req.body.truckId !== truckLoad.truckId.toString()) || 
      (req.body.date && new Date(req.body.date).toISOString() !== new Date(truckLoad.date).toISOString())) {
    
    const existingLoad = await TruckLoad.findOne({
      truckId: req.body.truckId || truckLoad.truckId,
      date: req.body.date ? new Date(req.body.date) : truckLoad.date,
      _id: { $ne: req.params.id } // Exclude current truck load
    });

    if (existingLoad) {
      return next(
        new ErrorResponse(
          `Truck is already assigned for the specified date`,
          400
        )
      );
    }
  }

  // Update truck load
  truckLoad = await TruckLoad.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });

  res.status(200).json({
    success: true,
    data: truckLoad
  });
});

// @desc    Update product assignments for a truck load
// @route   PUT /api/truckloads/:id/products
// @access  Private (warehouse_manager)
exports.updateProductAssignments = asyncHandler(async (req, res, next) => {
  // Only warehouse managers can update product assignments
  if (req.user.role !== 'warehouse_manager' && req.user.role !== 'admin') {
    return next(
      new ErrorResponse('Not authorized to update product assignments', 403)
    );
  }

  const truckLoad = await TruckLoad.findById(req.params.id);

  if (!truckLoad) {
    return next(
      new ErrorResponse(`Truck load not found with id of ${req.params.id}`, 404)
    );
  }

  const { products } = req.body;

  if (!products || !Array.isArray(products)) {
    return next(new ErrorResponse('Please provide products array', 400));
  }

  // Process each product in the array
  const updatedProducts = [];

  for (const product of products) {
    // Check if product exists
    const productExists = await Product.findById(product.productId);
    if (!productExists) {
      return next(
        new ErrorResponse(
          `Product not found with id of ${product.productId}`,
          404
        )
      );
    }

    // Find existing assignment or create new one
    let productAssignment = await ProductAssignment.findOne({
      truckLoadId: req.params.id,
      productId: product.productId
    });

    if (productAssignment) {
      // If quantity is 0, remove the product assignment
      if (product.quantity === 0) {
        await productAssignment.deleteOne();
        continue;
      }
      
      // Update existing assignment
      productAssignment = await ProductAssignment.findByIdAndUpdate(
        productAssignment._id,
        { quantity: product.quantity },
        { new: true, runValidators: true }
      );
    } else {
      // Create new assignment
      if (product.quantity < 1) {
        return next(
          new ErrorResponse(
            `Please provide a valid quantity for product ${productExists.name}`,
            400
          )
        );
      }

      productAssignment = await ProductAssignment.create({
        truckLoadId: req.params.id,
        productId: product.productId,
        quantity: product.quantity
      });
    }

    updatedProducts.push(productAssignment);
  }

  res.status(200).json({
    success: true,
    data: updatedProducts
  });
});

// @desc    Delete truck load
// @route   DELETE /api/truckloads/:id
// @access  Private (warehouse_manager)
exports.deleteTruckLoad = asyncHandler(async (req, res, next) => {
  // Only warehouse managers can delete truck loads
  if (req.user.role !== 'warehouse_manager' && req.user.role !== 'admin') {
    return next(
      new ErrorResponse('Not authorized to delete truck loads', 403)
    );
  }

  const truckLoad = await TruckLoad.findById(req.params.id);

  if (!truckLoad) {
    return next(
      new ErrorResponse(`Truck load not found with id of ${req.params.id}`, 404)
    );
  }

  // Delete all associated product assignments
  await ProductAssignment.deleteMany({ truckLoadId: req.params.id });

  // Delete the truck load
  await truckLoad.deleteOne();

  res.status(200).json({
    success: true,
    data: {}
  });
});

// @desc    Get truck loads for a sales rep
// @route   GET /api/truckloads/salesrep
// @access  Private (sales_rep)
exports.getSalesRepTruckLoads = asyncHandler(async (req, res, _next) => {
  // Find truck loads assigned to the requesting sales rep
  const truckLoads = await TruckLoad.find({ salesRepId: req.user.id })
    .populate('truckId', 'truckNumber')
    .populate('routeId', 'name startLocation endLocation waypoints')
    .sort('-date');

  // Get product assignments for each truck load
  const truckLoadsWithProducts = await Promise.all(
    truckLoads.map(async (truckLoad) => {
      const products = await ProductAssignment.find({
        truckLoadId: truckLoad._id
      }).populate('productId', 'name price description');

      return {
        truckLoad,
        products
      };
    })
  );

  res.status(200).json({
    success: true,
    count: truckLoads.length,
    data: truckLoadsWithProducts
  });
});

// @desc    Get truck loads for a specific date
// @route   GET /api/truckloads/date/:date
// @access  Private (owner, warehouse_manager)
exports.getTruckLoadsByDate = asyncHandler(async (req, res, _next) => {
  const date = new Date(req.params.date);
  
  // Set time to beginning of day
  date.setHours(0, 0, 0, 0);
  
  // Create end of day date
  const endDate = new Date(date);
  endDate.setHours(23, 59, 59, 999);

  // Find truck loads for the specified date
  const truckLoads = await TruckLoad.find({
    date: { $gte: date, $lte: endDate }
  })
    .populate('truckId', 'truckNumber')
    .populate('salesRepId', 'name email')
    .populate('routeId', 'name')
    .populate('createdBy', 'name');

  res.status(200).json({
    success: true,
    count: truckLoads.length,
    data: truckLoads
  });
}); 