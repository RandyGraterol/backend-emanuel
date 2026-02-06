import { Router } from 'express';
import {
  getAdminStats,
  getTeacherStats,
  getStudentStats,
  getRecentActivities,
} from '../controllers/analytics.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();

/**
 * @route   GET /api/v1/analytics/admin
 * @desc    Get admin dashboard statistics
 * @access  Private (Admin)
 */
router.get('/admin', authenticate, authorize('admin'), getAdminStats);

/**
 * @route   GET /api/v1/analytics/teacher/:teacherId
 * @desc    Get teacher dashboard statistics
 * @access  Private (Admin/Profesor)
 */
router.get('/teacher/:teacherId', authenticate, authorize('admin', 'profesor'), getTeacherStats);

/**
 * @route   GET /api/v1/analytics/student/:studentId
 * @desc    Get student dashboard statistics
 * @access  Private (Admin/Estudiante)
 */
router.get('/student/:studentId', authenticate, authorize('admin', 'estudiante'), getStudentStats);

export default router;


/**
 * @route   GET /api/v1/analytics/activities
 * @desc    Get recent activities for admin dashboard
 * @access  Private (Admin)
 */
router.get('/activities', authenticate, authorize('admin'), getRecentActivities);
