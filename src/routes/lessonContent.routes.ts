import { Router } from 'express';
import {
  createLessonContent,
  getLessonContents,
  updateLessonContent,
  deleteLessonContent,
} from '../controllers/lessonContent.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();

/**
 * @route   POST /api/v1/lessons/:lessonId/content
 * @desc    Create new lesson content
 * @access  Private (Admin/Profesor)
 */
router.post('/:lessonId/content', authenticate, authorize('admin', 'profesor'), createLessonContent);

/**
 * @route   GET /api/v1/lessons/:lessonId/content
 * @desc    Get all content for a lesson
 * @access  Public
 */
router.get('/:lessonId/content', getLessonContents);

/**
 * @route   PUT /api/v1/lessons/:lessonId/content/:contentId
 * @desc    Update lesson content
 * @access  Private (Admin/Profesor)
 */
router.put('/:lessonId/content/:contentId', authenticate, authorize('admin', 'profesor'), updateLessonContent);

/**
 * @route   DELETE /api/v1/lessons/:lessonId/content/:contentId
 * @desc    Delete lesson content
 * @access  Private (Admin/Profesor)
 */
router.delete('/:lessonId/content/:contentId', authenticate, authorize('admin', 'profesor'), deleteLessonContent);

export default router;
