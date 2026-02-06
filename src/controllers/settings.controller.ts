/**
 * Settings Controller
 * Handles HTTP requests for platform settings management
 */

import { Request, Response } from 'express';
import settingsService from '../services/settings.service';
import { logger } from '../utils/logger';

const CONTROLLER = 'SettingsController';

/**
 * Get all settings
 * @route GET /api/v1/settings
 * @access Private (Admin)
 */
export async function getAllSettings(req: Request, res: Response): Promise<void> {
  logger.controller.request(CONTROLLER, 'getAllSettings', req.user?.id);

  try {
    const settings = await settingsService.getAllSettings();

    // Transform settings to include parsed values
    const settingsData = settings.map(setting => ({
      id: setting.id,
      key: setting.key,
      value: setting.getParsedValue(),
      type: setting.type,
      description: setting.description,
      category: setting.category,
      updatedAt: setting.updatedAt,
    }));

    logger.controller.success(CONTROLLER, 'getAllSettings', req.user?.id, { count: settings.length });

    res.json({
      success: true,
      data: settingsData,
    });
  } catch (error) {
    logger.controller.error(CONTROLLER, 'getAllSettings', error as Error, req.user?.id);
    res.status(500).json({
      success: false,
      error: {
        message: 'Error fetching settings',
        code: 'FETCH_SETTINGS_ERROR',
      },
    });
  }
}

/**
 * Get a single setting by key
 * @route GET /api/v1/settings/:key
 * @access Private (Admin)
 */
export async function getSettingByKey(req: Request, res: Response): Promise<void> {
  const { key } = req.params;
  logger.controller.request(CONTROLLER, 'getSettingByKey', req.user?.id, { key });

  try {
    const setting = await settingsService.getSettingByKey(key);

    if (!setting) {
      logger.warn(`Setting not found: ${key}`, { controller: CONTROLLER, action: 'getSettingByKey' });
      res.status(404).json({
        success: false,
        error: {
          message: `Setting not found: ${key}`,
          code: 'SETTING_NOT_FOUND',
        },
      });
      return;
    }

    const settingData = {
      id: setting.id,
      key: setting.key,
      value: setting.getParsedValue(),
      type: setting.type,
      description: setting.description,
      category: setting.category,
      updatedAt: setting.updatedAt,
    };

    logger.controller.success(CONTROLLER, 'getSettingByKey', req.user?.id, { key });

    res.json({
      success: true,
      data: settingData,
    });
  } catch (error) {
    logger.controller.error(CONTROLLER, 'getSettingByKey', error as Error, req.user?.id);
    res.status(500).json({
      success: false,
      error: {
        message: 'Error fetching setting',
        code: 'FETCH_SETTING_ERROR',
      },
    });
  }
}

/**
 * Update multiple settings at once
 * @route PUT /api/v1/settings
 * @access Private (Admin)
 */
export async function updateSettings(req: Request, res: Response): Promise<void> {
  logger.controller.request(CONTROLLER, 'updateSettings', req.user?.id, { count: req.body.settings?.length });

  try {
    const { settings } = req.body;

    // Validate request body
    if (!settings || !Array.isArray(settings)) {
      logger.warn('Invalid request body for updateSettings', { controller: CONTROLLER, action: 'updateSettings' });
      res.status(400).json({
        success: false,
        error: {
          message: 'Invalid request body. Expected: { settings: [{ key, value }] }',
          code: 'INVALID_REQUEST',
        },
      });
      return;
    }

    if (settings.length === 0) {
      logger.warn('Empty settings array', { controller: CONTROLLER, action: 'updateSettings' });
      res.status(400).json({
        success: false,
        error: {
          message: 'Settings array cannot be empty',
          code: 'EMPTY_SETTINGS',
        },
      });
      return;
    }

    // Validate each setting has key and value
    for (const setting of settings) {
      if (!setting.key || setting.value === undefined) {
        logger.warn('Missing key or value in setting', { controller: CONTROLLER, action: 'updateSettings' });
        res.status(400).json({
          success: false,
          error: {
            message: 'Each setting must have a key and value',
            code: 'MISSING_FIELDS',
          },
        });
        return;
      }
    }

    // Update settings
    const updatedSettings = await settingsService.updateMultipleSettings(settings);

    // Transform response
    const settingsData = updatedSettings.map(setting => ({
      id: setting.id,
      key: setting.key,
      value: setting.getParsedValue(),
      type: setting.type,
      description: setting.description,
      category: setting.category,
      updatedAt: setting.updatedAt,
    }));

    logger.controller.success(CONTROLLER, 'updateSettings', req.user?.id, { count: updatedSettings.length });

    res.json({
      success: true,
      data: settingsData,
      message: `${updatedSettings.length} setting(s) updated successfully`,
    });
  } catch (error) {
    logger.controller.error(CONTROLLER, 'updateSettings', error as Error, req.user?.id);
    
    // Check if it's a validation error
    if (error instanceof Error && error.message.includes('Invalid value')) {
      res.status(400).json({
        success: false,
        error: {
          message: error.message,
          code: 'VALIDATION_ERROR',
        },
      });
      return;
    }

    // Check if it's a not found error
    if (error instanceof Error && error.message.includes('not found')) {
      res.status(404).json({
        success: false,
        error: {
          message: error.message,
          code: 'SETTING_NOT_FOUND',
        },
      });
      return;
    }

    res.status(500).json({
      success: false,
      error: {
        message: 'Error updating settings',
        code: 'UPDATE_SETTINGS_ERROR',
      },
    });
  }
}

/**
 * Update a single setting by key
 * @route PUT /api/v1/settings/:key
 * @access Private (Admin)
 */
export async function updateSettingByKey(req: Request, res: Response): Promise<void> {
  const { key } = req.params;
  const { value } = req.body;
  
  logger.controller.request(CONTROLLER, 'updateSettingByKey', req.user?.id, { key });

  try {
    // Validate request body
    if (value === undefined) {
      logger.warn('Missing value in request body', { controller: CONTROLLER, action: 'updateSettingByKey' });
      res.status(400).json({
        success: false,
        error: {
          message: 'Value is required',
          code: 'MISSING_VALUE',
        },
      });
      return;
    }

    // Update setting
    const updatedSetting = await settingsService.updateSetting(key, value);

    const settingData = {
      id: updatedSetting.id,
      key: updatedSetting.key,
      value: updatedSetting.getParsedValue(),
      type: updatedSetting.type,
      description: updatedSetting.description,
      category: updatedSetting.category,
      updatedAt: updatedSetting.updatedAt,
    };

    logger.controller.success(CONTROLLER, 'updateSettingByKey', req.user?.id, { key });

    res.json({
      success: true,
      data: settingData,
      message: 'Setting updated successfully',
    });
  } catch (error) {
    logger.controller.error(CONTROLLER, 'updateSettingByKey', error as Error, req.user?.id);
    
    // Check if it's a validation error
    if (error instanceof Error && error.message.includes('Invalid value')) {
      res.status(400).json({
        success: false,
        error: {
          message: error.message,
          code: 'VALIDATION_ERROR',
        },
      });
      return;
    }

    // Check if it's a not found error
    if (error instanceof Error && error.message.includes('not found')) {
      res.status(404).json({
        success: false,
        error: {
          message: error.message,
          code: 'SETTING_NOT_FOUND',
        },
      });
      return;
    }

    res.status(500).json({
      success: false,
      error: {
        message: 'Error updating setting',
        code: 'UPDATE_SETTING_ERROR',
      },
    });
  }
}
