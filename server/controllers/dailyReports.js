const DailyReport = require('../models/DailyReport');
const Truck = require('../models/Truck');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');

// @desc    Get all daily reports
// @route   GET /api/reports
// @access  Private (owner, warehouse_manager)
exports.getReports = asyncHandler(async (req, res, _next) => {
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
  query = DailyReport.find(JSON.parse(queryStr))
    .populate({
      path: 'truckId',
      select: 'truckNumber',
      populate: [
        { path: 'routeId', select: 'name' },
        { path: 'salesRepId', select: 'name email' }
      ]
    })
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
  const total = await DailyReport.countDocuments(JSON.parse(queryStr));

  query = query.skip(startIndex).limit(limit);

  // Execute query
  const reports = await query;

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
    count: reports.length,
    pagination,
    data: reports
  });
});

// @desc    Get single daily report
// @route   GET /api/reports/:id
// @access  Private (owner, warehouse_manager, sales_rep owner of report)
exports.getReport = asyncHandler(async (req, res, next) => {
  const report = await DailyReport.findById(req.params.id)
    .populate({
      path: 'truckId',
      select: 'truckNumber',
      populate: [
        { path: 'routeId', select: 'name startLocation endLocation waypoints' },
        { path: 'salesRepId', select: 'name email' }
      ]
    })
    .populate('createdBy', 'name');

  if (!report) {
    return next(
      new ErrorResponse(`Report not found with id of ${req.params.id}`, 404)
    );
  }

  // If user is not admin/owner/manager, make sure they own the report
  if (
    req.user.role !== 'admin' &&
    req.user.role !== 'owner' &&
    req.user.role !== 'warehouse_manager'
  ) {
    // Get the salesRepId from the truck
    const truck = await Truck.findById(report.truckId);
    
    if (!truck || truck.salesRepId.toString() !== req.user.id) {
      return next(
        new ErrorResponse(`Not authorized to access this report`, 403)
      );
    }
  }

  res.status(200).json({
    success: true,
    data: report
  });
});

// @desc    Create daily report
// @route   POST /api/reports
// @access  Private (warehouse_manager, sales_rep)
exports.createReport = asyncHandler(async (req, res, next) => {
  // Add created by user
  req.body.createdBy = req.user.id;

  // Check if truck exists
  const truck = await Truck.findById(req.body.truckId);
  if (!truck) {
    return next(
      new ErrorResponse(`Truck not found with id of ${req.body.truckId}`, 404)
    );
  }

  // If user is sales rep, make sure they are assigned to this truck
  if (req.user.role === 'sales_rep' && truck.salesRepId.toString() !== req.user.id) {
    return next(
      new ErrorResponse(`Not authorized to create report for this truck`, 403)
    );
  }

  // Create report
  const report = await DailyReport.create(req.body);

  res.status(201).json({
    success: true,
    data: report
  });
});

// @desc    Update daily report
// @route   PUT /api/reports/:id
// @access  Private (warehouse_manager, sales_rep owner of report)
exports.updateReport = asyncHandler(async (req, res, next) => {
  let report = await DailyReport.findById(req.params.id);

  if (!report) {
    return next(
      new ErrorResponse(`Report not found with id of ${req.params.id}`, 404)
    );
  }

  // If user is not admin/owner/manager, make sure they own the report
  if (
    req.user.role !== 'admin' &&
    req.user.role !== 'owner' &&
    req.user.role !== 'warehouse_manager'
  ) {
    // Get the salesRepId from the truck
    const truck = await Truck.findById(report.truckId);
    
    if (!truck || truck.salesRepId.toString() !== req.user.id) {
      return next(
        new ErrorResponse(`Not authorized to update this report`, 403)
      );
    }
  }

  // Don't let user change the truck or created by
  delete req.body.truckId;
  delete req.body.createdBy;

  report = await DailyReport.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });

  res.status(200).json({
    success: true,
    data: report
  });
});

// @desc    Delete daily report
// @route   DELETE /api/reports/:id
// @access  Private (warehouse_manager)
exports.deleteReport = asyncHandler(async (req, res, next) => {
  const report = await DailyReport.findById(req.params.id);

  if (!report) {
    return next(
      new ErrorResponse(`Report not found with id of ${req.params.id}`, 404)
    );
  }

  // Only warehouse_manager and admin can delete reports
  if (req.user.role !== 'admin' && req.user.role !== 'warehouse_manager') {
    return next(
      new ErrorResponse(`Not authorized to delete reports`, 403)
    );
  }

  await report.deleteOne();

  res.status(200).json({
    success: true,
    data: {}
  });
});

// @desc    Get truck distribution statistics
// @route   GET /api/reports/truck-stats
// @access  Private (owner, warehouse_manager)
exports.getTruckStats = asyncHandler(async (req, res, _next) => {
  // Create query for filtering
  let query = {};

  // Filter by date range if provided
  if (req.query.startDate && req.query.endDate) {
    query.date = {
      $gte: new Date(req.query.startDate),
      $lte: new Date(req.query.endDate)
    };
  } else if (req.query.startDate) {
    query.date = { $gte: new Date(req.query.startDate) };
  } else if (req.query.endDate) {
    query.date = { $lte: new Date(req.query.endDate) };
  }

  // Filter by truck if provided
  if (req.query.truckId) {
    query.truckId = req.query.truckId;
  }

  // Get all reports with these filters
  const reports = await DailyReport.find(query)
    .populate({
      path: 'truckId',
      select: 'truckNumber',
      populate: [
        { path: 'routeId', select: 'name' },
        { path: 'salesRepId', select: 'name email' }
      ]
    });

  // Calculate statistics
  const truckStats = reports.reduce((acc, report) => {
    const truckId = report.truckId._id.toString();
    const truck = report.truckId;
    
    if (!acc[truckId]) {
      acc[truckId] = {
        truckId: truckId,
        truckNumber: truck.truckNumber,
        routeId: truck.routeId._id,
        routeName: truck.routeId.name,
        salesRepId: truck.salesRepId._id,
        salesRepName: truck.salesRepId.name,
        productsOut: 0,
        sold: 0,
        returned: 0,
        returnPercentage: 0
      };
    }
    
    acc[truckId].productsOut += report.productsOut;
    acc[truckId].sold += report.sold;
    acc[truckId].returned += report.returned;
    
    // Recalculate return percentage
    if (acc[truckId].productsOut > 0) {
      acc[truckId].returnPercentage = (acc[truckId].returned / acc[truckId].productsOut * 100).toFixed(2);
    }
    
    return acc;
  }, {});

  // Convert to array
  const truckStatsArray = Object.values(truckStats);
  
  res.status(200).json({
    success: true,
    count: truckStatsArray.length,
    data: truckStatsArray
  });
}); 