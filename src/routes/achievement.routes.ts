import { Router } from 'express';
import {
  getStudentAchievements,
  getAllAchievements,
} from '../controllers/achievement.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();

/**
 * @route   GET /api/v1/achievements
 * @desc    Get all available achievements
 * @access  Public
 */
router.get('/', getAllAchievements);

/**
 * @route   GET /api/v1/achievements/students/:studentId
 * @desc    Get all achievements earned by a student
 * @access  Private (Admin/Estudiante)
 */
router.get('/students/:studentId', authenticate, authorize('admin', 'estudiante'), getStudentAchievements);

export default router;
