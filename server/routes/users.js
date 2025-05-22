const express = require('express');
const router = express.Router();
const { getUsers, getUserById, createUser, updateUser, deleteUser } = require('../controllers/userController');
const { check } = require('express-validator');
const { protect, authorize } = require('../middleware/auth');

// All routes below this middleware are protected
router.use(protect);

// Routes that only admins can access
router.get('/', authorize('admin'), getUsers);
router.get('/:id', authorize('admin'), getUserById);
router.delete('/:id', authorize('admin'), deleteUser);

// Routes that both admins and owners can access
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

module.exports = router; 