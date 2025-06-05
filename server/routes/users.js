const express = require('express');
const router = express.Router();
const { getUsers, getUserById, createUser, updateUser, deleteUser, getSalesReps, resetPassword } = require('../controllers/userController');
const { check } = require('express-validator');
const { protect, authorize } = require('../middleware/auth');

// All routes below this middleware are protected
router.use(protect);

// Route accessible to all authenticated users - for getting sales reps
router.get('/sales-reps', getSalesReps);

// Routes that both admins and owners can access
router.get('/', authorize('admin', 'owner'), getUsers);
router.get('/:id', authorize('admin', 'owner'), getUserById);
router.delete('/:id', authorize('admin', 'owner'), deleteUser);
router.post(
  '/',
  authorize('admin', 'owner'),
  [
    check('name', 'Name is required').not().isEmpty(),
    check('email', 'Please include a valid email').isEmail(),
    check('password', 'Please enter a password with 6 or more characters').isLength({ min: 6 }),
    check('role', 'Role is required').not().isEmpty()
  ],
  createUser
);

router.put('/:id', authorize('admin', 'owner'), updateUser);

// Reset password route
router.put(
  '/:id/reset-password',
  authorize('admin', 'owner'),
  [
    check('password', 'Please enter a password with 6 or more characters').isLength({ min: 6 })
  ],
  resetPassword
);

module.exports = router; 