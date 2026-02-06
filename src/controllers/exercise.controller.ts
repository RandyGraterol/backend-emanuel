import { Request, Response, NextFunction } from 'express';
import { Exercise, ExerciseAttempt, User } from '../models';
import { ExerciseCreationAttributes } from '../types/models';
import { sequelize } from '../config/database';
import { logger } from '../utils/logger';
import { achievementService } from '../services/achievement.service';

const CONTROLLER = 'ExerciseController';

/**
 * Controlador de Ejercicios
 */

/**
 * Crear un nuevo ejercicio (Admin/Profesor)
 */
export const createExercise = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const userId = (req as any).user?.id;
  logger.controller.request(CONTROLLER, 'createExercise', userId, { topic: req.body.topic, difficulty: req.body.difficulty });
  
  try {
    // Validate difficulty_new if provided
    if (req.body.difficulty_new && !['easy', 'medium', 'advanced'].includes(req.body.difficulty_new)) {
      res.status(400).json({
        success: false,
        error: {
          message: 'Invalid difficulty value. Must be one of: easy, medium, advanced',
          code: 'INVALID_DIFFICULTY',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Validate instructionText length if provided
    if (req.body.instructionText && req.body.instructionText.length > 500) {
      res.status(400).json({
        success: false,
        error: {
          message: 'Instruction text must not exceed 500 characters',
          code: 'INVALID_INSTRUCTION_TEXT',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Validate answerType if provided
    if (req.body.answerType && !['numeric', 'alphanumeric', 'multiple-choice'].includes(req.body.answerType)) {
      res.status(400).json({
        success: false,
        error: {
          message: 'Invalid answer type. Must be one of: numeric, alphanumeric, multiple-choice',
          code: 'INVALID_ANSWER_TYPE',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    const exerciseData: ExerciseCreationAttributes = {
      ...req.body,
      createdBy: userId,
    };

    const exercise = await Exercise.create(exerciseData);

    logger.controller.success(CONTROLLER, 'createExercise', userId, { exerciseId: exercise.id });

    res.status(201).json({
      success: true,
      data: exercise,
      message: 'Exercise created successfully',
    });
  } catch (error) {
    logger.controller.error(CONTROLLER, 'createExercise', error as Error, userId);
    next(error);
  }
};

/**
 * Obtener todos los ejercicios con filtros opcionales
 */
export const getAllExercises = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  logger.controller.request(CONTROLLER, 'getAllExercises', (req as any).user?.id, { query: req.query });
  
  try {
    const { topic, difficulty, difficulty_new, type, page = 1, limit = 20 } = req.query;

    const where: any = {};
    
    if (topic) where.topic = topic;
    if (difficulty) where.difficulty = difficulty;
    if (difficulty_new) {
      // Validate difficulty_new parameter
      if (!['easy', 'medium', 'advanced'].includes(difficulty_new as string)) {
        res.status(400).json({
          success: false,
          error: {
            message: 'Invalid difficulty_new value. Must be one of: easy, medium, advanced',
            code: 'INVALID_DIFFICULTY_FILTER',
            timestamp: new Date().toISOString(),
          },
        });
        return;
      }
      where.difficulty_new = difficulty_new;
    }
    if (type) where.type = type;

    const offset = (Number(page) - 1) * Number(limit);

    const { count, rows: exercises } = await Exercise.findAndCountAll({
      where,
      limit: Number(limit),
      offset,
      include: [
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'name', 'email', 'role'],
        },
      ],
      order: [['createdAt', 'DESC']],
    });

    logger.controller.success(CONTROLLER, 'getAllExercises', (req as any).user?.id, { count });

    res.json({
      success: true,
      data: {
        exercises,
        pagination: {
          total: count,
          page: Number(page),
          limit: Number(limit),
          totalPages: Math.ceil(count / Number(limit)),
        },
      },
    });
  } catch (error) {
    logger.controller.error(CONTROLLER, 'getAllExercises', error as Error, (req as any).user?.id);
    next(error);
  }
};

/**
 * Obtener un ejercicio por ID
 */
export const getExerciseById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const { id } = req.params;
  logger.controller.request(CONTROLLER, 'getExerciseById', (req as any).user?.id, { exerciseId: id });
  
  try {
    const exercise = await Exercise.findByPk(id, {
      include: [
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'name', 'email', 'role'],
        },
      ],
    });

    if (!exercise) {
      logger.warn(`Exercise not found: ${id}`, { controller: CONTROLLER, action: 'getExerciseById' });
      res.status(404).json({
        success: false,
        error: {
          message: 'Exercise not found',
          code: 'EXERCISE_NOT_FOUND',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    logger.controller.success(CONTROLLER, 'getExerciseById', (req as any).user?.id);

    res.json({
      success: true,
      data: exercise,
    });
  } catch (error) {
    logger.controller.error(CONTROLLER, 'getExerciseById', error as Error, (req as any).user?.id);
    next(error);
  }
};

/**
 * Actualizar un ejercicio (Admin/Profesor creador)
 */
export const updateExercise = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const { id } = req.params;
  const userId = (req as any).user?.id;
  logger.controller.request(CONTROLLER, 'updateExercise', userId, { exerciseId: id });
  
  try {
    // Validate difficulty_new if provided
    if (req.body.difficulty_new && !['easy', 'medium', 'advanced'].includes(req.body.difficulty_new)) {
      res.status(400).json({
        success: false,
        error: {
          message: 'Invalid difficulty value. Must be one of: easy, medium, advanced',
          code: 'INVALID_DIFFICULTY',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Validate instructionText length if provided
    if (req.body.instructionText && req.body.instructionText.length > 500) {
      res.status(400).json({
        success: false,
        error: {
          message: 'Instruction text must not exceed 500 characters',
          code: 'INVALID_INSTRUCTION_TEXT',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Validate answerType if provided
    if (req.body.answerType && !['numeric', 'alphanumeric', 'multiple-choice'].includes(req.body.answerType)) {
      res.status(400).json({
        success: false,
        error: {
          message: 'Invalid answer type. Must be one of: numeric, alphanumeric, multiple-choice',
          code: 'INVALID_ANSWER_TYPE',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    const userRole = (req as any).user.role;

    const exercise = await Exercise.findByPk(id);

    if (!exercise) {
      logger.warn(`Exercise not found: ${id}`, { controller: CONTROLLER, action: 'updateExercise' });
      res.status(404).json({
        success: false,
        error: {
          message: 'Exercise not found',
          code: 'EXERCISE_NOT_FOUND',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Solo el creador o un admin pueden actualizar
    if (exercise.createdBy !== userId && userRole !== 'admin') {
      logger.warn('Forbidden: User tried to update exercise they do not own', { controller: CONTROLLER, action: 'updateExercise', userId });
      res.status(403).json({
        success: false,
        error: {
          message: 'You do not have permission to update this exercise',
          code: 'FORBIDDEN',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    await exercise.update(req.body);

    logger.controller.success(CONTROLLER, 'updateExercise', userId, { exerciseId: id });

    res.json({
      success: true,
      data: exercise,
      message: 'Exercise updated successfully',
    });
  } catch (error) {
    logger.controller.error(CONTROLLER, 'updateExercise', error as Error, userId);
    next(error);
  }
};

/**
 * Eliminar un ejercicio (Admin/Profesor creador)
 */
export const deleteExercise = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const { id } = req.params;
  const userId = (req as any).user?.id;
  logger.controller.request(CONTROLLER, 'deleteExercise', userId, { exerciseId: id });
  
  try {
    const userRole = (req as any).user.role;

    const exercise = await Exercise.findByPk(id);

    if (!exercise) {
      logger.warn(`Exercise not found: ${id}`, { controller: CONTROLLER, action: 'deleteExercise' });
      res.status(404).json({
        success: false,
        error: {
          message: 'Exercise not found',
          code: 'EXERCISE_NOT_FOUND',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Solo el creador o un admin pueden eliminar
    if (exercise.createdBy !== userId && userRole !== 'admin') {
      logger.warn('Forbidden: User tried to delete exercise they do not own', { controller: CONTROLLER, action: 'deleteExercise', userId });
      res.status(403).json({
        success: false,
        error: {
          message: 'You do not have permission to delete this exercise',
          code: 'FORBIDDEN',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    await exercise.destroy();

    logger.controller.success(CONTROLLER, 'deleteExercise', userId, { exerciseId: id });

    res.json({
      success: true,
      message: 'Exercise deleted successfully',
    });
  } catch (error) {
    logger.controller.error(CONTROLLER, 'deleteExercise', error as Error, userId);
    next(error);
  }
};

/**
 * Enviar respuesta a un ejercicio (Estudiante)
 */
export const submitAnswer = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const { id } = req.params;
  const userId = (req as any).user?.id;
  logger.controller.request(CONTROLLER, 'submitAnswer', userId, { exerciseId: id });
  
  try {
    const { respuesta, tiempo_usado } = req.body;

    // Validate tiempo_usado if provided
    if (tiempo_usado !== undefined && tiempo_usado !== null) {
      if (typeof tiempo_usado !== 'number' || tiempo_usado < 0) {
        res.status(400).json({
          success: false,
          error: {
            message: 'tiempo_usado must be a non-negative number',
            code: 'INVALID_TIME',
            timestamp: new Date().toISOString(),
          },
        });
        return;
      }
    }

    const exercise = await Exercise.findByPk(id);

    if (!exercise) {
      logger.warn(`Exercise not found: ${id}`, { controller: CONTROLLER, action: 'submitAnswer' });
      res.status(404).json({
        success: false,
        error: {
          message: 'Exercise not found',
          code: 'EXERCISE_NOT_FOUND',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Verificar si la respuesta es correcta
    const esCorrect = respuesta.trim().toLowerCase() === exercise.correctAnswer.trim().toLowerCase();
    const puntosObtenidos = esCorrect ? exercise.points : 0;

    // Crear intento
    const attempt = await ExerciseAttempt.create({
      user_id: userId,
      exercise_id: id,
      respuesta,
      es_correcto: esCorrect,
      puntos_obtenidos: puntosObtenidos,
      tiempo_usado: tiempo_usado || null,
      attempted_at: new Date(),
    });

    // Evaluate achievements after exercise submission
    let newAchievements: any[] = [];
    try {
      newAchievements = await achievementService.evaluateAchievements(userId, {
        exerciseId: id,
        isCorrect: esCorrect,
        timeSpentSeconds: tiempo_usado || 0,
        difficulty: exercise.difficulty_new,
      });
    } catch (achievementError) {
      // Log error but don't block exercise submission
      logger.warn('Error evaluating achievements', { 
        controller: CONTROLLER, 
        action: 'submitAnswer',
        details: { 
          error: achievementError instanceof Error ? achievementError.message : String(achievementError)
        }
      });
    }

    logger.controller.success(CONTROLLER, 'submitAnswer', userId, { 
      exerciseId: id, 
      isCorrect: esCorrect, 
      points: puntosObtenidos,
      newAchievements: newAchievements.length 
    });

    res.json({
      success: true,
      data: {
        attempt,
        isCorrect: esCorrect,
        points: puntosObtenidos,
        explanation: exercise.explanation,
        correctAnswer: esCorrect ? undefined : exercise.correctAnswer,
        newAchievements: newAchievements.length > 0 ? newAchievements : undefined,
      },
      message: esCorrect ? 'Correct answer!' : 'Incorrect answer',
    });
  } catch (error) {
    logger.controller.error(CONTROLLER, 'submitAnswer', error as Error, userId);
    next(error);
  }
};

/**
 * Obtener intentos de un ejercicio por usuario
 */
export const getExerciseAttempts = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const { id } = req.params;
  const userId = (req as any).user?.id;
  logger.controller.request(CONTROLLER, 'getExerciseAttempts', userId, { exerciseId: id });
  
  try {
    const attempts = await ExerciseAttempt.findAll({
      where: {
        exercise_id: id,
        user_id: userId,
      },
      order: [['attempted_at', 'DESC']],
    });

    logger.controller.success(CONTROLLER, 'getExerciseAttempts', userId, { count: attempts.length });

    res.json({
      success: true,
      data: attempts,
    });
  } catch (error) {
    logger.controller.error(CONTROLLER, 'getExerciseAttempts', error as Error, userId);
    next(error);
  }
};

/**
 * Obtener estadísticas de ejercicios del usuario
 */
export const getUserExerciseStats = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const userId = (req as any).user?.id;
  logger.controller.request(CONTROLLER, 'getUserExerciseStats', userId);
  
  try {
    const attempts = await ExerciseAttempt.findAll({
      where: { user_id: userId },
      include: [
        {
          model: Exercise,
          as: 'exercise',
          attributes: ['topic', 'difficulty', 'points'],
        },
      ],
    });

    const stats = {
      totalAttempts: attempts.length,
      correctAttempts: attempts.filter(a => a.es_correcto).length,
      totalPoints: attempts.reduce((sum, a) => sum + a.puntos_obtenidos, 0),
      averageTime: attempts.filter(a => a.tiempo_usado).length > 0
        ? attempts.reduce((sum, a) => sum + (a.tiempo_usado || 0), 0) / attempts.filter(a => a.tiempo_usado).length
        : 0,
      byTopic: {} as any,
      byDifficulty: {} as any,
    };

    // Agrupar por tema
    attempts.forEach(attempt => {
      const exercise = (attempt as any).exercise;
      if (exercise) {
        if (!stats.byTopic[exercise.topic]) {
          stats.byTopic[exercise.topic] = { total: 0, correct: 0 };
        }
        stats.byTopic[exercise.topic].total++;
        if (attempt.es_correcto) {
          stats.byTopic[exercise.topic].correct++;
        }

        if (!stats.byDifficulty[exercise.difficulty]) {
          stats.byDifficulty[exercise.difficulty] = { total: 0, correct: 0 };
        }
        stats.byDifficulty[exercise.difficulty].total++;
        if (attempt.es_correcto) {
          stats.byDifficulty[exercise.difficulty].correct++;
        }
      }
    });

    logger.controller.success(CONTROLLER, 'getUserExerciseStats', userId, { totalAttempts: stats.totalAttempts });

    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    logger.controller.error(CONTROLLER, 'getUserExerciseStats', error as Error, userId);
    next(error);
  }
};

/**
 * Obtener ejercicios aleatorios para práctica
 */
export const getRandomExercises = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  logger.controller.request(CONTROLLER, 'getRandomExercises', (req as any).user?.id, { query: req.query });
  
  try {
    const { topic, difficulty, count = 5 } = req.query;

    const where: any = {};
    if (topic) where.topic = topic;
    if (difficulty) where.difficulty = difficulty;

    const exercises = await Exercise.findAll({
      where,
      order: sequelize.random(),
      limit: Number(count),
    });

    logger.controller.success(CONTROLLER, 'getRandomExercises', (req as any).user?.id, { count: exercises.length });

    res.json({
      success: true,
      data: exercises,
    });
  } catch (error) {
    logger.controller.error(CONTROLLER, 'getRandomExercises', error as Error, (req as any).user?.id);
    next(error);
  }
};
