import { Request, Response, NextFunction } from 'express';
import { achievementService } from '../services/achievement.service';

/**
 * @desc    Get all achievements earned by a student
 * @route   GET /api/v1/achievements/students/:studentId
 * @access  Private (Admin/Estudiante)
 */
export const getStudentAchievements = async (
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
          message: 'You do not have permission to view these achievements',
          code: 'FORBIDDEN',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    const achievements = await achievementService.getStudentAchievements(studentId);

    res.json({
      success: true,
      data: achievements,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all available achievements
 * @route   GET /api/v1/achievements
 * @access  Public
 */
export const getAllAchievements = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const achievements = await achievementService.getAllAchievements();

    res.json({
      success: true,
      data: achievements,
    });
  } catch (error) {
    next(error);
  }
};
