const express = require('express');
const {
  getTrucks,
  getTruck,
  createTruck,
  updateTruck,
  deleteTruck
} = require('../controllers/trucks');
const multer = require('multer');
const path = require('path');
const Truck = require('../models/Truck');

const router = express.Router();

// Import middleware
const { protect, authorize } = require('../middleware/auth');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function(req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function(req, file, cb) {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

const upload = multer({
  storage: storage,
  fileFilter: function(req, file, cb) {
    const filetypes = /jpeg|jpg|png|pdf/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = filetypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb('Error: Images and PDFs only!');
    }
  }
});

// Protect all routes
router.use(protect);

// Restrict access to owner and warehouse_manager
router
  .route('/')
  .get(authorize('admin', 'owner', 'warehouse_manager'), getTrucks)
  .post(
    authorize('admin', 'owner', 'warehouse_manager'),
    upload.fields([
      { name: 'registration', maxCount: 1 },
      { name: 'insurance', maxCount: 1 }
    ]),
    createTruck
  );

router
  .route('/:id')
  .get(authorize('admin', 'owner', 'warehouse_manager'), getTruck)
  .put(
    authorize('admin', 'owner', 'warehouse_manager'),
    upload.fields([
      { name: 'registration', maxCount: 1 },
      { name: 'insurance', maxCount: 1 }
    ]),
    updateTruck
  )
  .delete(authorize('admin', 'owner', 'warehouse_manager'), deleteTruck);

// Upload documents route
router
  .route('/:id/documents')
  .put(
    authorize('admin', 'owner', 'warehouse_manager'),
    upload.fields([
      { name: 'registration', maxCount: 1 },
      { name: 'insurance', maxCount: 1 }
    ]),
    async (req, res) => {
      try {
        let truck = await Truck.findById(req.params.id);
        if (!truck) {
          return res.status(404).json({
            success: false,
            error: 'Truck not found'
          });
        }

        // Initialize or maintain existing documents object
        const documents = truck.documents || {};

        // Update document paths if new files are uploaded
        if (req.files) {
          if (req.files.registration) {
            documents.registration = {
              path: req.files.registration[0].path,
              uploadDate: Date.now()
            };
          }
          if (req.files.insurance) {
            documents.insurance = {
              path: req.files.insurance[0].path,
              uploadDate: Date.now()
            };
          }
        }

        // Update truck with new documents
        truck = await Truck.findByIdAndUpdate(
          req.params.id,
          { documents },
          { new: true, runValidators: true }
        );

        res.json({
          success: true,
          data: truck
        });
      } catch (error) {
        res.status(500).json({
          success: false,
          error: error.message || 'Error uploading documents'
        });
      }
    }
  );

// Get all trucks
router.get('/', async (req, res) => {
  const trucks = await Truck.find();
  res.json({
    success: true,
    data: trucks
  });
});

// Get single truck
router.get('/:id', async (req, res) => {
  const truck = await Truck.findById(req.params.id);
  if (!truck) {
    return res.status(404).json({
      success: false,
      error: 'Truck not found'
    });
  }
  res.json({
    success: true,
    data: truck
  });
});

// Create truck
router.post('/', upload.fields([
  { name: 'registration', maxCount: 1 },
  { name: 'insurance', maxCount: 1 }
]), async (req, res) => {
  try {
    const truckData = {
      ...req.body,
      documents: {}
    };

    if (req.files) {
      if (req.files.registration) {
        truckData.documents.registration = {
          path: req.files.registration[0].path,
          uploadDate: Date.now()
        };
      }
      if (req.files.insurance) {
        truckData.documents.insurance = {
          path: req.files.insurance[0].path,
          uploadDate: Date.now()
        };
      }
    }

    const truck = await Truck.create(truckData);
    res.status(201).json({
      success: true,
      data: truck
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        error: 'Duplicate truck number or license plate'
      });
    }
    res.status(500).json({
      success: false,
      error: error.message || 'Server Error'
    });
  }
});

// Update truck
router.put('/:id', upload.fields([
  { name: 'registration', maxCount: 1 },
  { name: 'insurance', maxCount: 1 }
]), async (req, res) => {
  try {
    let truck = await Truck.findById(req.params.id);
    if (!truck) {
      return res.status(404).json({
        success: false,
        error: 'Truck not found'
      });
    }

    const updateData = { ...req.body };
    if (req.files) {
      updateData.documents = truck.documents || {};
      if (req.files.registration) {
        updateData.documents.registration = {
          path: req.files.registration[0].path,
          uploadDate: Date.now()
        };
      }
      if (req.files.insurance) {
        updateData.documents.insurance = {
          path: req.files.insurance[0].path,
          uploadDate: Date.now()
        };
      }
    }

    truck = await Truck.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      data: truck
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({
        success: false,
        error: 'Duplicate truck number or license plate'
      });
    }
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
});

// Delete truck
router.delete('/:id', async (req, res) => {
  const truck = await Truck.findById(req.params.id);
  if (!truck) {
    return res.status(404).json({
      success: false,
      error: 'Truck not found'
    });
  }

  await truck.remove();
  res.json({
    success: true,
    data: {}
  });
});

module.exports = router; 