import { Router } from 'express';
import {
  createExercise,
  getAllExercises,
  getExerciseById,
  updateExercise,
  deleteExercise,
  submitAnswer,
  getExerciseAttempts,
  getUserExerciseStats,
  getRandomExercises,
} from '../controllers/exercise.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();

/**
 * Rutas de Ejercicios
 */

// Rutas públicas (requieren autenticación)
router.get('/', authenticate, getAllExercises);
router.get('/random', authenticate, getRandomExercises);
router.get('/stats', authenticate, getUserExerciseStats);
router.get('/:id', authenticate, getExerciseById);
router.get('/:id/attempts', authenticate, getExerciseAttempts);

// Enviar respuesta (estudiantes)
router.post('/:id/submit', authenticate, submitAnswer);

// Rutas protegidas (admin y profesores)
router.post('/', authenticate, authorize('admin', 'profesor'), createExercise);
router.put('/:id', authenticate, authorize('admin', 'profesor'), updateExercise);
router.delete('/:id', authenticate, authorize('admin', 'profesor'), deleteExercise);

export default router;
