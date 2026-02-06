import { Request, Response, NextFunction } from 'express';
import { LessonContent, Lesson, User } from '../models';

/**
 * @desc    Create new lesson content
 * @route   POST /api/v1/lessons/:lessonId/content
 * @access  Private (Admin/Profesor)
 */
export const createLessonContent = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { lessonId } = req.params;
    const { content, order } = req.body;
    const userId = req.user?.id;

    // Validate required fields
    if (!content) {
      res.status(400).json({
        success: false,
        error: {
          message: 'Content is required',
          code: 'VALIDATION_ERROR',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Check if lesson exists
    const lesson = await Lesson.findByPk(lessonId);
    if (!lesson) {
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

    // Create lesson content
    const lessonContent = await LessonContent.create({
      lesson_id: lessonId,
      content,
      order: order || 1,
      created_by: userId!,
    });

    res.status(201).json({
      success: true,
      data: lessonContent,
    });
  } catch (error: any) {
    // Handle unique constraint violation
    if (error.name === 'SequelizeUniqueConstraintError') {
      res.status(400).json({
        success: false,
        error: {
          message: 'Content with this order already exists for this lesson',
          code: 'DUPLICATE_ORDER',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }
    next(error);
  }
};

/**
 * @desc    Get all content for a lesson
 * @route   GET /api/v1/lessons/:lessonId/content
 * @access  Public
 */
export const getLessonContents = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { lessonId } = req.params;

    // Check if lesson exists
    const lesson = await Lesson.findByPk(lessonId);
    if (!lesson) {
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

    // Get all content for the lesson, ordered by order field
    const contents = await LessonContent.findAll({
      where: { lesson_id: lessonId },
      order: [['order', 'ASC']],
      include: [
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'name', 'email'],
        },
      ],
    });

    res.json({
      success: true,
      data: contents,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update lesson content
 * @route   PUT /api/v1/lessons/:lessonId/content/:contentId
 * @access  Private (Admin/Profesor)
 */
export const updateLessonContent = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { lessonId, contentId } = req.params;
    const { content, order } = req.body;
    const userId = req.user?.id;
    const userRole = req.user?.role;

    // Find the lesson content
    const lessonContent = await LessonContent.findOne({
      where: {
        id: contentId,
        lesson_id: lessonId,
      },
    });

    if (!lessonContent) {
      res.status(404).json({
        success: false,
        error: {
          message: 'Lesson content not found',
          code: 'CONTENT_NOT_FOUND',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Check if user is the creator or admin
    if (userRole !== 'admin' && lessonContent.created_by !== userId) {
      res.status(403).json({
        success: false,
        error: {
          message: 'You do not have permission to update this content',
          code: 'FORBIDDEN',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Update the content
    if (content !== undefined) {
      lessonContent.content = content;
    }
    if (order !== undefined) {
      lessonContent.order = order;
    }

    await lessonContent.save();

    res.json({
      success: true,
      data: lessonContent,
    });
  } catch (error: any) {
    // Handle unique constraint violation
    if (error.name === 'SequelizeUniqueConstraintError') {
      res.status(400).json({
        success: false,
        error: {
          message: 'Content with this order already exists for this lesson',
          code: 'DUPLICATE_ORDER',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }
    next(error);
  }
};

/**
 * @desc    Delete lesson content
 * @route   DELETE /api/v1/lessons/:lessonId/content/:contentId
 * @access  Private (Admin/Profesor)
 */
export const deleteLessonContent = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { lessonId, contentId } = req.params;
    const userId = req.user?.id;
    const userRole = req.user?.role;

    // Find the lesson content
    const lessonContent = await LessonContent.findOne({
      where: {
        id: contentId,
        lesson_id: lessonId,
      },
    });

    if (!lessonContent) {
      res.status(404).json({
        success: false,
        error: {
          message: 'Lesson content not found',
          code: 'CONTENT_NOT_FOUND',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Check if user is the creator or admin
    if (userRole !== 'admin' && lessonContent.created_by !== userId) {
      res.status(403).json({
        success: false,
        error: {
          message: 'You do not have permission to delete this content',
          code: 'FORBIDDEN',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Delete the content
    await lessonContent.destroy();

    res.json({
      success: true,
      data: {
        message: 'Lesson content deleted successfully',
      },
    });
  } catch (error) {
    next(error);
  }
};
