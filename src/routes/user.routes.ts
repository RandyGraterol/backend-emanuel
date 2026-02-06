import { Router } from 'express';
import {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  getUserStats,
  getProfile,
  updateProfile,
  changePassword,
  changeEmail,
} from '../controllers/user.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();

/**
 * @route   GET /api/v1/users/profile
 * @desc    Get current user profile
 * @access  Private
 */
router.get('/profile', authenticate, getProfile);

/**
 * @route   PUT /api/v1/users/profile
 * @desc    Update current user profile
 * @access  Private
 */
router.put('/profile', authenticate, updateProfile);

/**
 * @route   POST /api/v1/users/change-password
 * @desc    Change current user password
 * @access  Private
 */
router.post('/change-password', authenticate, changePassword);

/**
 * @route   POST /api/v1/users/change-email
 * @desc    Change current user email
 * @access  Private
 */
router.post('/change-email', authenticate, changeEmail);

/**
 * @route   GET /api/v1/users
 * @desc    Get all users (admin and profesor can view)
 * @access  Private (Admin, Profesor)
 */
router.get('/', authenticate, authorize('admin', 'profesor'), getAllUsers);

/**
 * @route   GET /api/v1/users/stats
 * @desc    Get user statistics (admin only)
 * @access  Private (Admin)
 */
router.get('/stats', authenticate, authorize('admin'), getUserStats);

/**
 * @route   GET /api/v1/users/:id
 * @desc    Get user by ID (admin or self)
 * @access  Private
 */
router.get('/:id', authenticate, getUserById);

/**
 * @route   POST /api/v1/users
 * @desc    Create a new user (admin only)
 * @access  Private (Admin)
 */
router.post('/', authenticate, authorize('admin'), createUser);

/**
 * @route   PUT /api/v1/users/:id
 * @desc    Update a user (admin or self)
 * @access  Private
 */
router.put('/:id', authenticate, updateUser);

/**
 * @route   DELETE /api/v1/users/:id
 * @desc    Delete a user (admin only)
 * @access  Private (Admin)
 */
router.delete('/:id', authenticate, authorize('admin'), deleteUser);

export default router;
