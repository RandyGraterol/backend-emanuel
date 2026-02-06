import { Router } from 'express';
import {
  getAllCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  getCourseStats,
} from '../controllers/course.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();

/**
 * @route   GET /api/v1/courses/stats
 * @desc    Get course statistics
 * @access  Private (Admin/Profesor)
 */
router.get('/stats', authenticate, getCourseStats);

/**
 * @route   GET /api/v1/courses
 * @desc    Get all courses with optional filters
 * @access  Public
 */
router.get('/', getAllCourses);

/**
 * @route   GET /api/v1/courses/:id
 * @desc    Get course by ID
 * @access  Public
 */
router.get('/:id', getCourseById);

/**
 * @route   POST /api/v1/courses
 * @desc    Create a new course
 * @access  Private (Admin/Profesor)
 */
router.post('/', authenticate, authorize('admin', 'profesor'), createCourse);

/**
 * @route   PUT /api/v1/courses/:id
 * @desc    Update a course
 * @access  Private (Admin/Profesor)
 */
router.put('/:id', authenticate, authorize('admin', 'profesor'), updateCourse);

/**
 * @route   DELETE /api/v1/courses/:id
 * @desc    Delete a course
 * @access  Private (Admin/Profesor)
 */
router.delete('/:id', authenticate, authorize('admin', 'profesor'), deleteCourse);

export default router;
