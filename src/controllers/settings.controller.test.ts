/**
 * Integration Tests for Settings Controller
 */

import { Request, Response } from 'express';
import { sequelize } from '../config/database';
import Settings from '../models/Settings';
import { seedSettings } from '../seeders/settings.seeder';
import {
  getAllSettings,
  getSettingByKey,
  updateSettings,
  updateSettingByKey,
} from './settings.controller';

// Mock logger to avoid console output during tests
jest.mock('../utils/logger', () => ({
  logger: {
    controller: {
      request: jest.fn(),
      success: jest.fn(),
      error: jest.fn(),
    },
    warn: jest.fn(),
  },
}));

// Helper function to create mock request
function createMockRequest(params: any = {}, body: any = {}, query: any = {}, user: any = { id: 'admin-id', role: 'admin' }): Partial<Request> {
  return {
    params,
    body,
    query,
    user,
  };
}

// Helper function to create mock response
function createMockResponse(): Partial<Response> {
  const res: any = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

beforeAll(async () => {
  await sequelize.sync({ force: true });
  await seedSettings();
});

beforeEach(async () => {
  await Settings.destroy({ where: {}, truncate: true });
  await seedSettings();
});

afterAll(async () => {
  await sequelize.close();
});

describe('SettingsController - getAllSettings', () => {
  it('should return all settings with parsed values', async () => {
    const req = createMockRequest();
    const res = createMockResponse();

    await getAllSettings(req as Request, res as Response);

    expect(res.json).toHaveBeenCalledWith({
      success: true,
      data: expect.arrayContaining([
        expect.objectContaining({
          key: 'platform.name',
          value: 'MathLearn',
          type: 'string',
          category: 'general',
        }),
      ]),
    });

    const call = (res.json as jest.Mock).mock.calls[0][0];
    expect(call.data).toHaveLength(9);
  });

  it('should return empty array when no settings exist', async () => {
    await Settings.destroy({ where: {}, truncate: true });

    const req = createMockRequest();
    const res = createMockResponse();

    await getAllSettings(req as Request, res as Response);

    expect(res.json).toHaveBeenCalledWith({
      success: true,
      data: [],
    });
    
    // Restore settings for other tests
    await seedSettings();
  });
});

describe('SettingsController - getSettingByKey', () => {
  it('should return a setting when key exists', async () => {
    const req = createMockRequest({ key: 'platform.name' });
    const res = createMockResponse();

    await getSettingByKey(req as Request, res as Response);

    expect(res.json).toHaveBeenCalledWith({
      success: true,
      data: expect.objectContaining({
        key: 'platform.name',
        value: 'MathLearn',
        type: 'string',
      }),
    });
  });

  it('should return 404 when key does not exist', async () => {
    const req = createMockRequest({ key: 'nonexistent.key' });
    const res = createMockResponse();

    await getSettingByKey(req as Request, res as Response);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      error: expect.objectContaining({
        code: 'SETTING_NOT_FOUND',
      }),
    });
  });

  it('should return parsed value for number type', async () => {
    const req = createMockRequest({ key: 'limits.max_exercise_attempts' });
    const res = createMockResponse();

    await getSettingByKey(req as Request, res as Response);

    const call = (res.json as jest.Mock).mock.calls[0][0];
    expect(call.data.value).toBe(3);
    expect(typeof call.data.value).toBe('number');
  });

  it('should return parsed value for boolean type', async () => {
    const req = createMockRequest({ key: 'notifications.new_registrations' });
    const res = createMockResponse();

    await getSettingByKey(req as Request, res as Response);

    const call = (res.json as jest.Mock).mock.calls[0][0];
    expect(call.data.value).toBe(true);
    expect(typeof call.data.value).toBe('boolean');
  });
});

describe('SettingsController - updateSettings', () => {
  it('should update multiple settings successfully', async () => {
    const req = createMockRequest(
      {},
      {
        settings: [
          { key: 'platform.name', value: 'New Platform Name' },
          { key: 'limits.max_exercise_attempts', value: 5 },
        ],
      }
    );
    const res = createMockResponse();

    await updateSettings(req as Request, res as Response);

    expect(res.json).toHaveBeenCalledWith({
      success: true,
      data: expect.arrayContaining([
        expect.objectContaining({
          key: 'platform.name',
          value: 'New Platform Name',
        }),
        expect.objectContaining({
          key: 'limits.max_exercise_attempts',
          value: 5,
        }),
      ]),
      message: '2 setting(s) updated successfully',
    });
  });

  it('should return 400 when settings array is missing', async () => {
    const req = createMockRequest({}, {});
    const res = createMockResponse();

    await updateSettings(req as Request, res as Response);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      error: expect.objectContaining({
        code: 'INVALID_REQUEST',
      }),
    });
  });

  it('should return 400 when settings array is empty', async () => {
    const req = createMockRequest({}, { settings: [] });
    const res = createMockResponse();

    await updateSettings(req as Request, res as Response);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      error: expect.objectContaining({
        code: 'EMPTY_SETTINGS',
      }),
    });
  });

  it('should return 400 when setting is missing key or value', async () => {
    const req = createMockRequest({}, { settings: [{ key: 'platform.name' }] });
    const res = createMockResponse();

    await updateSettings(req as Request, res as Response);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      error: expect.objectContaining({
        code: 'MISSING_FIELDS',
      }),
    });
  });

  it('should return 400 when value is invalid', async () => {
    const req = createMockRequest(
      {},
      {
        settings: [{ key: 'limits.max_exercise_attempts', value: -5 }],
      }
    );
    const res = createMockResponse();

    await updateSettings(req as Request, res as Response);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      error: expect.objectContaining({
        code: 'VALIDATION_ERROR',
      }),
    });
  });

  it('should return 404 when setting key does not exist', async () => {
    const req = createMockRequest(
      {},
      {
        settings: [{ key: 'nonexistent.key', value: 'value' }],
      }
    );
    const res = createMockResponse();

    await updateSettings(req as Request, res as Response);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      error: expect.objectContaining({
        code: 'SETTING_NOT_FOUND',
      }),
    });
  });
});

describe('SettingsController - updateSettingByKey', () => {
  it('should update a single setting successfully', async () => {
    const req = createMockRequest({ key: 'platform.name' }, { value: 'Updated Name' });
    const res = createMockResponse();

    await updateSettingByKey(req as Request, res as Response);

    expect(res.json).toHaveBeenCalledWith({
      success: true,
      data: expect.objectContaining({
        key: 'platform.name',
        value: 'Updated Name',
      }),
      message: 'Setting updated successfully',
    });
  });

  it('should return 400 when value is missing', async () => {
    const req = createMockRequest({ key: 'platform.name' }, {});
    const res = createMockResponse();

    await updateSettingByKey(req as Request, res as Response);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      error: expect.objectContaining({
        code: 'MISSING_VALUE',
      }),
    });
  });

  it('should return 400 when value is invalid', async () => {
    const req = createMockRequest({ key: 'limits.max_exercise_attempts' }, { value: -5 });
    const res = createMockResponse();

    await updateSettingByKey(req as Request, res as Response);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      error: expect.objectContaining({
        code: 'VALIDATION_ERROR',
      }),
    });
  });

  it('should return 404 when key does not exist', async () => {
    const req = createMockRequest({ key: 'nonexistent.key' }, { value: 'value' });
    const res = createMockResponse();

    await updateSettingByKey(req as Request, res as Response);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      error: expect.objectContaining({
        code: 'SETTING_NOT_FOUND',
      }),
    });
  });

  it('should update number setting with correct type', async () => {
    const req = createMockRequest({ key: 'limits.max_exercise_attempts' }, { value: 10 });
    const res = createMockResponse();

    await updateSettingByKey(req as Request, res as Response);

    const call = (res.json as jest.Mock).mock.calls[0][0];
    expect(call.data.value).toBe(10);
    expect(typeof call.data.value).toBe('number');
  });

  it('should update boolean setting with correct type', async () => {
    const req = createMockRequest({ key: 'notifications.new_registrations' }, { value: false });
    const res = createMockResponse();

    await updateSettingByKey(req as Request, res as Response);

    const call = (res.json as jest.Mock).mock.calls[0][0];
    expect(call.data.value).toBe(false);
    expect(typeof call.data.value).toBe('boolean');
  });
});

describe('SettingsController - Authorization', () => {
  it('should work with admin user', async () => {
    const req = createMockRequest({}, {}, {}, { id: 'admin-id', role: 'admin' });
    const res = createMockResponse();

    await getAllSettings(req as Request, res as Response);

    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: true,
      })
    );
  });

  // Note: Authorization middleware is tested separately
  // These tests assume the middleware has already validated the user
});
