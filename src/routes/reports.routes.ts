/**
 * Reports Routes
 * Defines routes for admin reports and analytics endpoints
 * All routes require authentication and admin role
 * 
 * **Validates: Requirements 9.1-9.7, 14.1, 14.5**
 */

import { Router } from 'express';
import { reportsController } from '../controllers/reports.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();

/**
 * All reports routes require authentication and admin role
 */
router.use(authenticate);
router.use(authorize('admin'));

/**
 * GET /api/v1/reports/overview
 * Get overview statistics for the admin dashboard
 */
router.get('/overview', (req, res) => reportsController.getOverview(req, res));

/**
 * GET /api/v1/reports/students
 * Get detailed student reports with optional filtering and sorting
 * Query params: courseId, sortBy, order, page, limit
 */
router.get('/students', (req, res) => reportsController.getStudentsReport(req, res));

/**
 * GET /api/v1/reports/courses
 * Get detailed course reports
 * Query params: page, limit
 */
router.get('/courses', (req, res) => reportsController.getCoursesReport(req, res));

/**
 * GET /api/v1/reports/exercises
 * Get detailed exercise reports
 * Query params: page, limit
 */
router.get('/exercises', (req, res) => reportsController.getExercisesReport(req, res));

/**
 * GET /api/v1/reports/export
 * Export report data in CSV or JSON format
 * Query params: type (students|courses|exercises|overview), format (csv|json), courseId, sortBy, order
 */
router.get('/export', (req, res) => reportsController.exportReport(req, res));

export default router;
