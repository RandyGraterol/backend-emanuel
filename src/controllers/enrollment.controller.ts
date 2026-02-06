import { Request, Response } from 'express';
import { Enrollment, Course, User, Unit, Lesson } from '../models';
import { logger } from '../utils/logger';

const CONTROLLER = 'EnrollmentController';

/**
 * Inscribirse a un curso
 */
export async function enrollInCourse(req: Request, res: Response): Promise<void> {
  const { courseId } = req.params;
  const userId = req.user?.id;
  
  logger.controller.request(CONTROLLER, 'enrollInCourse', userId, { courseId });
  
  try {
    if (!userId) {
      res.status(401).json({
        success: false,
        error: { message: 'User not authenticated', code: 'NOT_AUTHENTICATED' },
      });
      return;
    }

    // Verificar que el curso existe
    const course = await Course.findByPk(courseId);
    if (!course) {
      logger.warn(`Course not found: ${courseId}`, { controller: CONTROLLER, action: 'enrollInCourse' });
      res.status(404).json({
        success: false,
        error: { message: 'Course not found', code: 'COURSE_NOT_FOUND' },
      });
      return;
    }

    // Verificar si ya está inscrito
    const existingEnrollment = await Enrollment.findOne({
      where: { user_id: userId, course_id: courseId },
    });

    if (existingEnrollment) {
      logger.warn(`User already enrolled in course`, { controller: CONTROLLER, action: 'enrollInCourse', userId });
      res.status(400).json({
        success: false,
        error: { message: 'Already enrolled in this course', code: 'ALREADY_ENROLLED' },
      });
      return;
    }

    // Crear inscripción
    const enrollment = await Enrollment.create({
      user_id: userId,
      course_id: courseId,
      progreso: 0,
      estado: 'en_progreso',
      enrolled_at: new Date(),
    });

    logger.controller.success(CONTROLLER, 'enrollInCourse', userId, { courseId, enrollmentId: enrollment.id });

    res.status(201).json({
      success: true,
      data: enrollment,
      message: 'Successfully enrolled in course',
    });
  } catch (error) {
    logger.controller.error(CONTROLLER, 'enrollInCourse', error as Error, userId);
    res.status(500).json({
      success: false,
      error: { message: 'Error enrolling in course', code: 'ENROLLMENT_ERROR' },
    });
  }
}

/**
 * Obtener cursos inscritos del usuario autenticado
 */
export async function getMyEnrollments(req: Request, res: Response): Promise<void> {
  const userId = req.user?.id;
  
  logger.controller.request(CONTROLLER, 'getMyEnrollments', userId);
  
  try {
    if (!userId) {
      res.status(401).json({
        success: false,
        error: { message: 'User not authenticated', code: 'NOT_AUTHENTICATED' },
      });
      return;
    }

    const enrollments = await Enrollment.findAll({
      where: { user_id: userId },
      include: [
        {
          model: Course,
          as: 'course',
          include: [
            {
              model: User,
              as: 'profesor',
              attributes: ['id', 'name', 'email'],
            },
            {
              model: Unit,
              as: 'units',
              include: [{ model: Lesson, as: 'lessons' }],
            },
          ],
        },
      ],
      order: [['enrolled_at', 'DESC']],
    });

    logger.controller.success(CONTROLLER, 'getMyEnrollments', userId, { count: enrollments.length });

    res.json({
      success: true,
      data: enrollments,
    });
  } catch (error) {
    logger.controller.error(CONTROLLER, 'getMyEnrollments', error as Error, userId);
    res.status(500).json({
      success: false,
      error: { message: 'Error fetching enrollments', code: 'FETCH_ENROLLMENTS_ERROR' },
    });
  }
}

/**
 * Cancelar inscripción de un curso
 */
export async function unenrollFromCourse(req: Request, res: Response): Promise<void> {
  const { courseId } = req.params;
  const userId = req.user?.id;
  
  logger.controller.request(CONTROLLER, 'unenrollFromCourse', userId, { courseId });
  
  try {
    if (!userId) {
      res.status(401).json({
        success: false,
        error: { message: 'User not authenticated', code: 'NOT_AUTHENTICATED' },
      });
      return;
    }

    const enrollment = await Enrollment.findOne({
      where: { user_id: userId, course_id: courseId },
    });

    if (!enrollment) {
      logger.warn(`Enrollment not found`, { controller: CONTROLLER, action: 'unenrollFromCourse', userId });
      res.status(404).json({
        success: false,
        error: { message: 'Enrollment not found', code: 'ENROLLMENT_NOT_FOUND' },
      });
      return;
    }

    await enrollment.destroy();

    logger.controller.success(CONTROLLER, 'unenrollFromCourse', userId, { courseId });

    res.json({
      success: true,
      message: 'Successfully unenrolled from course',
    });
  } catch (error) {
    logger.controller.error(CONTROLLER, 'unenrollFromCourse', error as Error, userId);
    res.status(500).json({
      success: false,
      error: { message: 'Error unenrolling from course', code: 'UNENROLL_ERROR' },
    });
  }
}

/**
 * Actualizar progreso de un curso
 */
export async function updateProgress(req: Request, res: Response): Promise<void> {
  const { courseId } = req.params;
  const { progreso } = req.body;
  const userId = req.user?.id;
  
  logger.controller.request(CONTROLLER, 'updateProgress', userId, { courseId, progreso });
  
  try {
    if (!userId) {
      res.status(401).json({
        success: false,
        error: { message: 'User not authenticated', code: 'NOT_AUTHENTICATED' },
      });
      return;
    }

    const enrollment = await Enrollment.findOne({
      where: { user_id: userId, course_id: courseId },
    });

    if (!enrollment) {
      res.status(404).json({
        success: false,
        error: { message: 'Enrollment not found', code: 'ENROLLMENT_NOT_FOUND' },
      });
      return;
    }

    // Actualizar progreso
    const newProgress = Math.min(100, Math.max(0, progreso));
    const newEstado = newProgress >= 100 ? 'completado' : 'en_progreso';

    await enrollment.update({
      progreso: newProgress,
      estado: newEstado,
    });

    logger.controller.success(CONTROLLER, 'updateProgress', userId, { courseId, progreso: newProgress });

    res.json({
      success: true,
      data: enrollment,
    });
  } catch (error) {
    logger.controller.error(CONTROLLER, 'updateProgress', error as Error, userId);
    res.status(500).json({
      success: false,
      error: { message: 'Error updating progress', code: 'UPDATE_PROGRESS_ERROR' },
    });
  }
}

/**
 * Verificar si el usuario está inscrito en un curso
 */
export async function checkEnrollment(req: Request, res: Response): Promise<void> {
  const { courseId } = req.params;
  const userId = req.user?.id;
  
  try {
    if (!userId) {
      res.status(401).json({
        success: false,
        error: { message: 'User not authenticated', code: 'NOT_AUTHENTICATED' },
      });
      return;
    }

    const enrollment = await Enrollment.findOne({
      where: { user_id: userId, course_id: courseId },
    });

    res.json({
      success: true,
      data: {
        isEnrolled: !!enrollment,
        enrollment: enrollment || null,
      },
    });
  } catch (error) {
    logger.controller.error(CONTROLLER, 'checkEnrollment', error as Error, userId);
    res.status(500).json({
      success: false,
      error: { message: 'Error checking enrollment', code: 'CHECK_ENROLLMENT_ERROR' },
    });
  }
}

/**
 * Obtener todas las inscripciones (Admin only)
 * Requirements: 2.1, 2.3, 2.4
 */
export async function getAllEnrollmentsForAdmin(req: Request, res: Response): Promise<void> {
  const userId = req.user?.id;
  
  logger.controller.request(CONTROLLER, 'getAllEnrollmentsForAdmin', userId);
  
  try {
    if (!userId) {
      res.status(401).json({
        success: false,
        error: { message: 'User not authenticated', code: 'NOT_AUTHENTICATED' },
      });
      return;
    }

    // Query enrollments with joins to User and Course
    const enrollments = await Enrollment.findAll({
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email'],
        },
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'titulo'],
        },
      ],
      order: [['enrolled_at', 'DESC']],
    });

    // Transform data for frontend consumption
    const formattedData = enrollments.map((enrollment: any) => ({
      id: enrollment.id,
      student_name: enrollment.user?.name || 'Unknown',
      student_email: enrollment.user?.email || 'N/A',
      course_name: enrollment.course?.titulo || 'Unknown Course',
      course_id: enrollment.course_id,
      progreso: enrollment.progreso,
      estado: enrollment.estado,
      enrolled_at: enrollment.enrolled_at,
    }));

    logger.controller.success(CONTROLLER, 'getAllEnrollmentsForAdmin', userId, { 
      count: formattedData.length 
    });

    res.json({
      success: true,
      data: formattedData,
    });
  } catch (error) {
    logger.controller.error(CONTROLLER, 'getAllEnrollmentsForAdmin', error as Error, userId);
    res.status(500).json({
      success: false,
      error: { message: 'Error fetching enrollments', code: 'FETCH_ENROLLMENTS_ERROR' },
    });
  }
}
