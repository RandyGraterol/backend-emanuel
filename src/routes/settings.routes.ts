/**
 * Settings Routes
 * Defines API endpoints for platform settings management
 */

import { Router } from 'express';
import {
  getAllSettings,
  getSettingByKey,
  updateSettings,
  updateSettingByKey,
} from '../controllers/settings.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();

/**
 * @route   GET /api/v1/settings
 * @desc    Get all settings
 * @access  Private (Admin)
 */
router.get('/', authenticate, authorize('admin'), getAllSettings);

/**
 * @route   GET /api/v1/settings/:key
 * @desc    Get a single setting by key
 * @access  Private (Admin)
 */
router.get('/:key', authenticate, authorize('admin'), getSettingByKey);

/**
 * @route   PUT /api/v1/settings
 * @desc    Update multiple settings at once
 * @access  Private (Admin)
 */
router.put('/', authenticate, authorize('admin'), updateSettings);

/**
 * @route   PUT /api/v1/settings/:key
 * @desc    Update a single setting by key
 * @access  Private (Admin)
 */
router.put('/:key', authenticate, authorize('admin'), updateSettingByKey);

export default router;
