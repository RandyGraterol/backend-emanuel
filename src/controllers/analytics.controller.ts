import { Request, Response, NextFunction } from 'express';
import { analyticsService } from '../services/analytics.service';
import { activityService } from '../services/activity.service';

/**
 * @desc    Get admin dashboard statistics
 * @route   GET /api/v1/analytics/admin
 * @access  Private (Admin)
 */
export const getAdminStats = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const stats = await analyticsService.getAdminStats();

    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get teacher dashboard statistics
 * @route   GET /api/v1/analytics/teacher/:teacherId
 * @access  Private (Admin/Profesor)
 */
export const getTeacherStats = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { teacherId } = req.params;
    const userId = req.user?.id;
    const userRole = req.user?.role;

    // Check if user is authorized (admin or the teacher themselves)
    if (userRole !== 'admin' && userId !== teacherId) {
      res.status(403).json({
        success: false,
        error: {
          message: 'You do not have permission to view these statistics',
          code: 'FORBIDDEN',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    const stats = await analyticsService.getTeacherStats(teacherId);

    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get student dashboard statistics
 * @route   GET /api/v1/analytics/student/:studentId
 * @access  Private (Admin/Estudiante)
 */
export const getStudentStats = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { studentId } = req.params;
    const userId = req.user?.id;
    const userRole = req.user?.role;

    // Check if user is authorized (admin or the student themselves)
    if (userRole !== 'admin' && userId !== studentId) {
      res.status(403).json({
        success: false,
        error: {
          message: 'You do not have permission to view these statistics',
          code: 'FORBIDDEN',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    const stats = await analyticsService.getStudentStats(studentId);

    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};


/**
 * @desc    Get recent activities for admin dashboard
 * @route   GET /api/v1/analytics/activities
 * @access  Private (Admin)
 */
export const getRecentActivities = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const activities = await activityService.getRecentActivities();

    res.json({
      success: true,
      data: activities,
    });
  } catch (error) {
    next(error);
  }
};
