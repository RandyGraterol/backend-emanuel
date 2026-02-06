import { Router } from 'express';
import {
  enrollInCourse,
  getMyEnrollments,
  unenrollFromCourse,
  updateProgress,
  checkEnrollment,
  getAllEnrollmentsForAdmin,
} from '../controllers/enrollment.controller';
import { authenticate, requireAdmin } from '../middlewares/auth.middleware';

const router = Router();

/**
 * @route   GET /api/v1/enrollments/admin/all
 * @desc    Get all enrollments (Admin only)
 * @access  Private (Admin)
 */
router.get('/admin/all', authenticate, requireAdmin, getAllEnrollmentsForAdmin);

/**
 * @route   GET /api/v1/enrollments/my
 * @desc    Get all enrollments for authenticated user
 * @access  Private
 */
router.get('/my', authenticate, getMyEnrollments);

/**
 * @route   GET /api/v1/enrollments/check/:courseId
 * @desc    Check if user is enrolled in a course
 * @access  Private
 */
router.get('/check/:courseId', authenticate, checkEnrollment);

/**
 * @route   POST /api/v1/enrollments/:courseId
 * @desc    Enroll in a course
 * @access  Private
 */
router.post('/:courseId', authenticate, enrollInCourse);

/**
 * @route   PUT /api/v1/enrollments/:courseId/progress
 * @desc    Update course progress
 * @access  Private
 */
router.put('/:courseId/progress', authenticate, updateProgress);

/**
 * @route   DELETE /api/v1/enrollments/:courseId
 * @desc    Unenroll from a course
 * @access  Private
 */
router.delete('/:courseId', authenticate, unenrollFromCourse);

export default router;
