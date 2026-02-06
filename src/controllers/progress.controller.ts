import { Request, Response, NextFunction } from 'express';
import { LessonProgress, Lesson, Unit, Course, ExerciseAttempt, Exercise, Enrollment } from '../models';
import { logger } from '../utils/logger';

const CONTROLLER = 'ProgressController';

/**
 * Controlador de Progreso
 */

/**
 * Obtener progreso de lecciones del usuario
 */
export const getUserLessonProgress = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const userId = (req as any).user?.id;
  logger.controller.request(CONTROLLER, 'getUserLessonProgress', userId);
  
  try {
    const progress = await LessonProgress.findAll({
      where: { user_id: userId },
      include: [
        {
          model: Lesson,
          as: 'lesson',
          attributes: ['id', 'titulo', 'orden'],
          include: [
            {
              model: Unit,
              as: 'unit',
              attributes: ['id', 'titulo', 'course_id'],
            },
          ],
        },
      ],
      order: [['updatedAt', 'DESC']],
    });

    logger.controller.success(CONTROLLER, 'getUserLessonProgress', userId, { count: progress.length });

    res.json({
      success: true,
      data: progress,
    });
  } catch (error) {
    logger.controller.error(CONTROLLER, 'getUserLessonProgress', error as Error, userId);
    next(error);
  }
};

/**
 * Marcar lección como completada
 */
export const markLessonComplete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const { lessonId } = req.params;
  const userId = (req as any).user?.id;
  logger.controller.request(CONTROLLER, 'markLessonComplete', userId, { lessonId });
  
  try {
    // Verificar que la lección existe
    const lesson = await Lesson.findByPk(lessonId);
    if (!lesson) {
      logger.warn(`Lesson not found: ${lessonId}`, { controller: CONTROLLER, action: 'markLessonComplete' });
      res.status(404).json({
        success: false,
        error: {
          message: 'Lesson not found',
          code: 'LESSON_NOT_FOUND',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Crear o actualizar progreso
    const [progress, created] = await LessonProgress.findOrCreate({
      where: { user_id: userId, lesson_id: lessonId },
      defaults: {
        user_id: userId,
        lesson_id: lessonId,
        completado: true,
        completed_at: new Date(),
      },
    });

    if (!created && !progress.completado) {
      await progress.update({
        completado: true,
        completed_at: new Date(),
      });
    }

    logger.controller.success(CONTROLLER, 'markLessonComplete', userId, { lessonId, created });

    res.json({
      success: true,
      data: progress,
      message: created ? 'Lesson marked as complete' : 'Lesson progress updated',
    });
  } catch (error) {
    logger.controller.error(CONTROLLER, 'markLessonComplete', error as Error, userId);
    next(error);
  }
};

/**
 * Obtener progreso general del estudiante (dashboard)
 */
export const getStudentDashboardStats = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const userId = (req as any).user?.id;
  logger.controller.request(CONTROLLER, 'getStudentDashboardStats', userId);
  
  try {
    // Obtener intentos de ejercicios
    const exerciseAttempts = await ExerciseAttempt.findAll({
      where: { user_id: userId },
      include: [
        {
          model: Exercise,
          as: 'exercise',
          attributes: ['topic', 'difficulty', 'points'],
        },
      ],
    });

    // Obtener inscripciones
    const enrollments = await Enrollment.findAll({
      where: { user_id: userId },
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'titulo', 'nivel'],
        },
      ],
    });

    // Obtener progreso de lecciones
    const lessonProgress = await LessonProgress.findAll({
      where: { user_id: userId, completado: true },
    });

    // Calcular estadísticas
    const stats = {
      // Ejercicios
      totalExerciseAttempts: exerciseAttempts.length,
      correctExercises: exerciseAttempts.filter(a => a.es_correcto).length,
      totalPoints: exerciseAttempts.reduce((sum, a) => sum + a.puntos_obtenidos, 0),
      averageAccuracy: exerciseAttempts.length > 0
        ? (exerciseAttempts.filter(a => a.es_correcto).length / exerciseAttempts.length) * 100
        : 0,
      
      // Cursos
      enrolledCourses: enrollments.length,
      averageCourseProgress: enrollments.length > 0
        ? enrollments.reduce((sum, e) => sum + e.progreso, 0) / enrollments.length
        : 0,
      
      // Lecciones
      completedLessons: lessonProgress.length,
      
      // Por tema
      byTopic: {} as Record<string, { total: number; correct: number; points: number }>,
      
      // Por dificultad
      byDifficulty: {} as Record<string, { total: number; correct: number; points: number }>,
      
      // Racha (simplificada)
      currentStreak: calculateStreak(exerciseAttempts),
    };

    // Agrupar por tema
    exerciseAttempts.forEach(attempt => {
      const exercise = (attempt as any).exercise;
      if (exercise) {
        if (!stats.byTopic[exercise.topic]) {
          stats.byTopic[exercise.topic] = { total: 0, correct: 0, points: 0 };
        }
        stats.byTopic[exercise.topic].total++;
        if (attempt.es_correcto) {
          stats.byTopic[exercise.topic].correct++;
        }
        stats.byTopic[exercise.topic].points += attempt.puntos_obtenidos;

        if (!stats.byDifficulty[exercise.difficulty]) {
          stats.byDifficulty[exercise.difficulty] = { total: 0, correct: 0, points: 0 };
        }
        stats.byDifficulty[exercise.difficulty].total++;
        if (attempt.es_correcto) {
          stats.byDifficulty[exercise.difficulty].correct++;
        }
        stats.byDifficulty[exercise.difficulty].points += attempt.puntos_obtenidos;
      }
    });

    logger.controller.success(CONTROLLER, 'getStudentDashboardStats', userId, { 
      totalAttempts: stats.totalExerciseAttempts,
      enrolledCourses: stats.enrolledCourses 
    });

    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    logger.controller.error(CONTROLLER, 'getStudentDashboardStats', error as Error, userId);
    next(error);
  }
};

/**
 * Calcular racha de días consecutivos
 */
function calculateStreak(attempts: ExerciseAttempt[]): number {
  if (attempts.length === 0) return 0;

  const sortedAttempts = [...attempts].sort((a, b) => 
    new Date(b.attempted_at).getTime() - new Date(a.attempted_at).getTime()
  );

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let streak = 0;
  let currentDate = today;

  const attemptDates = new Set(
    sortedAttempts.map(a => {
      const date = new Date(a.attempted_at);
      date.setHours(0, 0, 0, 0);
      return date.getTime();
    })
  );

  while (attemptDates.has(currentDate.getTime())) {
    streak++;
    currentDate = new Date(currentDate.getTime() - 24 * 60 * 60 * 1000);
  }

  return streak;
}

/**
 * Obtener logros del usuario
 */
export const getUserAchievements = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const userId = (req as any).user?.id;
  logger.controller.request(CONTROLLER, 'getUserAchievements', userId);
  
  try {
    // Obtener estadísticas para calcular logros
    const exerciseAttempts = await ExerciseAttempt.findAll({
      where: { user_id: userId },
    });

    const stats = {
      totalExercisesCompleted: exerciseAttempts.length,
      totalCorrectAnswers: exerciseAttempts.filter(a => a.es_correcto).length,
      totalScore: exerciseAttempts.reduce((sum, a) => sum + a.puntos_obtenidos, 0),
      averagePercentage: exerciseAttempts.length > 0
        ? (exerciseAttempts.filter(a => a.es_correcto).length / exerciseAttempts.length) * 100
        : 0,
      longestStreak: calculateStreak(exerciseAttempts),
    };

    // Definir logros y verificar cuáles están desbloqueados
    const achievements = [
      {
        id: 'first_steps',
        title: 'Primeros Pasos',
        description: 'Completa tu primer ejercicio',
        unlocked: stats.totalExercisesCompleted >= 1,
        progress: Math.min(stats.totalExercisesCompleted, 1),
        maxProgress: 1,
      },
      {
        id: 'dedicated_learner',
        title: 'Estudiante Dedicado',
        description: 'Completa 10 ejercicios',
        unlocked: stats.totalExercisesCompleted >= 10,
        progress: Math.min(stats.totalExercisesCompleted, 10),
        maxProgress: 10,
      },
      {
        id: 'exercise_master',
        title: 'Maestro de Ejercicios',
        description: 'Completa 50 ejercicios',
        unlocked: stats.totalExercisesCompleted >= 50,
        progress: Math.min(stats.totalExercisesCompleted, 50),
        maxProgress: 50,
      },
      {
        id: 'sharp_shooter',
        title: 'Tirador Certero',
        description: 'Alcanza 80% de precisión promedio',
        unlocked: stats.averagePercentage >= 80,
        progress: Math.min(Math.round(stats.averagePercentage), 80),
        maxProgress: 80,
      },
      {
        id: 'perfectionist',
        title: 'Perfeccionista',
        description: 'Alcanza 95% de precisión promedio',
        unlocked: stats.averagePercentage >= 95,
        progress: Math.min(Math.round(stats.averagePercentage), 95),
        maxProgress: 95,
      },
      {
        id: 'on_fire',
        title: 'En Llamas',
        description: 'Mantén una racha de 7 días',
        unlocked: stats.longestStreak >= 7,
        progress: Math.min(stats.longestStreak, 7),
        maxProgress: 7,
      },
      {
        id: 'hundred_questions',
        title: 'Centenario',
        description: 'Responde 100 preguntas correctamente',
        unlocked: stats.totalCorrectAnswers >= 100,
        progress: Math.min(stats.totalCorrectAnswers, 100),
        maxProgress: 100,
      },
      {
        id: 'high_scorer',
        title: 'Puntuación Alta',
        description: 'Alcanza 1000 puntos totales',
        unlocked: stats.totalScore >= 1000,
        progress: Math.min(stats.totalScore, 1000),
        maxProgress: 1000,
      },
    ];

    const unlockedCount = achievements.filter(a => a.unlocked).length;

    logger.controller.success(CONTROLLER, 'getUserAchievements', userId, { 
      unlockedCount,
      totalAchievements: achievements.length 
    });

    res.json({
      success: true,
      data: {
        achievements,
        stats: {
          unlocked: unlockedCount,
          total: achievements.length,
          percentage: Math.round((unlockedCount / achievements.length) * 100),
        },
      },
    });
  } catch (error) {
    logger.controller.error(CONTROLLER, 'getUserAchievements', error as Error, userId);
    next(error);
  }
};
