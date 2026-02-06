import { Request, Response } from 'express';
import { Course, Unit, Lesson, User } from '../models';
import { logger } from '../utils/logger';

const CONTROLLER = 'CourseController';

/**
 * Obtener todos los cursos con filtros opcionales
 */
export async function getAllCourses(req: Request, res: Response) {
  logger.controller.request(CONTROLLER, 'getAllCourses', req.user?.id);
  
  try {
    const { nivel, tipo_contenido, profesor_id } = req.query;

    const where: any = {};
    if (nivel) where.nivel = nivel;
    if (tipo_contenido) where.tipo_contenido = tipo_contenido;
    if (profesor_id) where.profesor_id = profesor_id;

    const courses = await Course.findAll({
      where,
      include: [
        {
          model: User,
          as: 'profesor',
          attributes: ['id', 'name', 'email'],
        },
        {
          model: Unit,
          as: 'units',
          include: [
            {
              model: Lesson,
              as: 'lessons',
            },
          ],
        },
      ],
      order: [
        ['createdAt', 'DESC'],
        [{ model: Unit, as: 'units' }, 'orden', 'ASC'],
        [{ model: Unit, as: 'units' }, { model: Lesson, as: 'lessons' }, 'orden', 'ASC'],
      ],
    });

    logger.controller.success(CONTROLLER, 'getAllCourses', req.user?.id, { count: courses.length });
    
    res.json({
      success: true,
      data: courses,
    });
  } catch (error) {
    logger.controller.error(CONTROLLER, 'getAllCourses', error as Error, req.user?.id);
    res.status(500).json({
      success: false,
      error: {
        message: 'Error fetching courses',
        code: 'FETCH_COURSES_ERROR',
      },
    });
  }
}

/**
 * Obtener un curso por ID
 */
export async function getCourseById(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  logger.controller.request(CONTROLLER, 'getCourseById', req.user?.id, { courseId: id });
  
  try {
    const course = await Course.findByPk(id, {
      include: [
        {
          model: User,
          as: 'profesor',
          attributes: ['id', 'name', 'email'],
        },
        {
          model: Unit,
          as: 'units',
          include: [
            {
              model: Lesson,
              as: 'lessons',
            },
          ],
        },
      ],
      order: [
        [{ model: Unit, as: 'units' }, 'orden', 'ASC'],
        [{ model: Unit, as: 'units' }, { model: Lesson, as: 'lessons' }, 'orden', 'ASC'],
      ],
    });

    if (!course) {
      logger.warn(`Course not found: ${id}`, { controller: CONTROLLER, action: 'getCourseById' });
      res.status(404).json({
        success: false,
        error: {
          message: 'Course not found',
          code: 'COURSE_NOT_FOUND',
        },
      });
      return;
    }

    logger.controller.success(CONTROLLER, 'getCourseById', req.user?.id, { courseId: id });
    res.json({
      success: true,
      data: course,
    });
  } catch (error) {
    logger.controller.error(CONTROLLER, 'getCourseById', error as Error, req.user?.id);
    res.status(500).json({
      success: false,
      error: {
        message: 'Error fetching course',
        code: 'FETCH_COURSE_ERROR',
      },
    });
  }
}

/**
 * Crear un nuevo curso
 */
export async function createCourse(req: Request, res: Response): Promise<void> {
  logger.controller.request(CONTROLLER, 'createCourse', req.user?.id, { body: req.body });
  
  try {
    const { titulo, descripcion, imagen_url, nivel, tipo_contenido, video_url, profesor_id, lessons } = req.body;

    // Validaciones
    if (!titulo || !descripcion || !nivel || !tipo_contenido || !profesor_id) {
      logger.warn('Missing required fields for course creation', { 
        controller: CONTROLLER, 
        action: 'createCourse',
        details: { titulo: !!titulo, descripcion: !!descripcion, nivel: !!nivel, tipo_contenido: !!tipo_contenido, profesor_id: !!profesor_id }
      });
      res.status(400).json({
        success: false,
        error: {
          message: 'Missing required fields: titulo, descripcion, nivel, tipo_contenido, profesor_id',
          code: 'MISSING_FIELDS',
        },
      });
      return;
    }

    // Verificar que el profesor existe
    const profesor = await User.findByPk(profesor_id);
    if (!profesor) {
      logger.warn(`Profesor not found: ${profesor_id}`, { controller: CONTROLLER, action: 'createCourse' });
      res.status(404).json({
        success: false,
        error: {
          message: 'Profesor not found',
          code: 'PROFESOR_NOT_FOUND',
        },
      });
      return;
    }

    // Si hay video_url, intentar obtener thumbnail automáticamente
    let finalImageUrl = imagen_url;
    if (video_url && !imagen_url) {
      try {
        const { MediaFetcherService } = await import('../services/media-fetcher.service');
        const mediaFetcher = new MediaFetcherService();
        const thumbnailUrl = await mediaFetcher.fetchYouTubeThumbnail(video_url);
        if (thumbnailUrl) {
          finalImageUrl = thumbnailUrl;
          logger.info('Auto-fetched YouTube thumbnail', { controller: CONTROLLER, action: 'createCourse', details: { thumbnailUrl } });
        }
      } catch (error) {
        logger.warn('Failed to fetch YouTube thumbnail', { controller: CONTROLLER, action: 'createCourse', details: { error: error instanceof Error ? error.message : String(error) } });
        // Continue without thumbnail - not a critical error
      }
    }

    const course = await Course.create({
      titulo,
      descripcion,
      imagen_url: finalImageUrl,
      nivel,
      tipo_contenido: 'video', // Siempre video
      video_url,
      profesor_id,
    });

    // Si se proporcionan lecciones, crear una unidad por defecto y las lecciones
    if (lessons && Array.isArray(lessons) && lessons.length > 0) {
      const unit = await Unit.create({
        titulo: 'Unidad Principal',
        orden: 1,
        course_id: course.id,
      });

      for (let i = 0; i < lessons.length; i++) {
        const lesson = lessons[i];
        await Lesson.create({
          titulo: lesson.titulo || `Lección ${i + 1}`,
          tipo: lesson.tipo || 'teoria',
          contenido: lesson.contenido || '',
          duracion: lesson.duracion || '15',
          orden: i + 1,
          unit_id: unit.id,
        });
      }
    }

    const courseWithRelations = await Course.findByPk(course.id, {
      include: [
        {
          model: User,
          as: 'profesor',
          attributes: ['id', 'name', 'email'],
        },
        {
          model: Unit,
          as: 'units',
          include: [
            {
              model: Lesson,
              as: 'lessons',
            },
          ],
        },
      ],
    });

    logger.controller.success(CONTROLLER, 'createCourse', req.user?.id, { courseId: course.id, titulo });
    
    res.status(201).json({
      success: true,
      data: courseWithRelations,
    });
  } catch (error) {
    logger.controller.error(CONTROLLER, 'createCourse', error as Error, req.user?.id);
    res.status(500).json({
      success: false,
      error: {
        message: 'Error creating course',
        code: 'CREATE_COURSE_ERROR',
      },
    });
  }
}

/**
 * Actualizar un curso
 */
export async function updateCourse(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  logger.controller.request(CONTROLLER, 'updateCourse', req.user?.id, { courseId: id });
  
  try {
    const { titulo, descripcion, imagen_url, nivel, video_url, lessons } = req.body;

    const course = await Course.findByPk(id);

    if (!course) {
      logger.warn(`Course not found for update: ${id}`, { controller: CONTROLLER, action: 'updateCourse' });
      res.status(404).json({
        success: false,
        error: {
          message: 'Course not found',
          code: 'COURSE_NOT_FOUND',
        },
      });
      return;
    }

    // Si hay video_url nuevo y no hay imagen_url, intentar obtener thumbnail
    let finalImageUrl = imagen_url !== undefined ? imagen_url : course.imagen_url;
    if (video_url && video_url !== course.video_url && imagen_url === undefined) {
      try {
        const { MediaFetcherService } = await import('../services/media-fetcher.service');
        const mediaFetcher = new MediaFetcherService();
        const thumbnailUrl = await mediaFetcher.fetchYouTubeThumbnail(video_url);
        if (thumbnailUrl) {
          finalImageUrl = thumbnailUrl;
          logger.info('Auto-fetched YouTube thumbnail on update', { controller: CONTROLLER, action: 'updateCourse', details: { thumbnailUrl } });
        }
      } catch (error) {
        logger.warn('Failed to fetch YouTube thumbnail on update', { controller: CONTROLLER, action: 'updateCourse', details: { error: error instanceof Error ? error.message : String(error) } });
      }
    }

    await course.update({
      titulo: titulo || course.titulo,
      descripcion: descripcion || course.descripcion,
      imagen_url: finalImageUrl,
      nivel: nivel || course.nivel,
      tipo_contenido: 'video', // Siempre video
      video_url: video_url !== undefined ? video_url : course.video_url,
    });

    // Si se proporcionan lecciones, actualizar la estructura
    if (lessons && Array.isArray(lessons)) {
      // Obtener o crear la unidad principal
      let unit = await Unit.findOne({ where: { course_id: id }, order: [['orden', 'ASC']] });
      
      if (!unit) {
        unit = await Unit.create({
          titulo: 'Unidad Principal',
          orden: 1,
          course_id: id,
        });
      }

      // Eliminar lecciones existentes de esta unidad
      await Lesson.destroy({ where: { unit_id: unit.id } });

      // Crear nuevas lecciones con el orden especificado
      for (let i = 0; i < lessons.length; i++) {
        const lesson = lessons[i];
        await Lesson.create({
          titulo: lesson.titulo || `Lección ${i + 1}`,
          tipo: lesson.tipo || 'teoria',
          contenido: lesson.contenido || '',
          duracion: lesson.duracion || '15',
          orden: i + 1,
          unit_id: unit.id,
        });
      }
    }

    const updatedCourse = await Course.findByPk(id, {
      include: [
        {
          model: User,
          as: 'profesor',
          attributes: ['id', 'name', 'email'],
        },
        {
          model: Unit,
          as: 'units',
          include: [
            {
              model: Lesson,
              as: 'lessons',
            },
          ],
        },
      ],
    });

    logger.controller.success(CONTROLLER, 'updateCourse', req.user?.id, { courseId: id });
    
    res.json({
      success: true,
      data: updatedCourse,
    });
  } catch (error) {
    logger.controller.error(CONTROLLER, 'updateCourse', error as Error, req.user?.id);
    res.status(500).json({
      success: false,
      error: {
        message: 'Error updating course',
        code: 'UPDATE_COURSE_ERROR',
      },
    });
  }
}

/**
 * Eliminar un curso
 */
export async function deleteCourse(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  logger.controller.request(CONTROLLER, 'deleteCourse', req.user?.id, { courseId: id });
  
  try {
    const course = await Course.findByPk(id);

    if (!course) {
      logger.warn(`Course not found for deletion: ${id}`, { controller: CONTROLLER, action: 'deleteCourse' });
      res.status(404).json({
        success: false,
        error: {
          message: 'Course not found',
          code: 'COURSE_NOT_FOUND',
        },
      });
      return;
    }

    await course.destroy();

    logger.controller.success(CONTROLLER, 'deleteCourse', req.user?.id, { courseId: id });
    
    res.json({
      success: true,
      message: 'Course deleted successfully',
    });
  } catch (error) {
    logger.controller.error(CONTROLLER, 'deleteCourse', error as Error, req.user?.id);
    res.status(500).json({
      success: false,
      error: {
        message: 'Error deleting course',
        code: 'DELETE_COURSE_ERROR',
      },
    });
  }
}

/**
 * Obtener estadísticas de cursos
 */
export async function getCourseStats(req: Request, res: Response): Promise<void> {
  logger.controller.request(CONTROLLER, 'getCourseStats', req.user?.id);
  
  try {
    const totalCourses = await Course.count();
    
    const stats = {
      total: totalCourses,
      byLevel: {
        basico: 0,
        intermedio: 0,
        avanzado: 0,
      },
    };
    
    // Contar por nivel
    for (const level of ['basico', 'intermedio', 'avanzado']) {
      stats.byLevel[level as keyof typeof stats.byLevel] = await Course.count({ where: { nivel: level } });
    }

    logger.controller.success(CONTROLLER, 'getCourseStats', req.user?.id, { totalCourses });
    
    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    logger.controller.error(CONTROLLER, 'getCourseStats', error as Error, req.user?.id);
    res.status(500).json({
      success: false,
      error: {
        message: 'Error fetching course stats',
        code: 'FETCH_STATS_ERROR',
      },
    });
  }
}
