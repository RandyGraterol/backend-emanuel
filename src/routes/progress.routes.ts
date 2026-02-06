import { Router } from 'express';
import {
  getUserLessonProgress,
  markLessonComplete,
  getStudentDashboardStats,
  getUserAchievements,
} from '../controllers/progress.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();

/**
 * Rutas de Progreso
 */

// Todas las rutas requieren autenticación
router.get('/lessons', authenticate, getUserLessonProgress);
router.post('/lessons/:lessonId/complete', authenticate, markLessonComplete);
router.get('/dashboard', authenticate, getStudentDashboardStats);
router.get('/achievements', authenticate, getUserAchievements);

export default router;
