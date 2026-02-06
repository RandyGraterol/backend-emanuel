/**
 * Property-Based Tests for Settings Controller
 * Feature: admin-reports-settings, Property 19: Settings Update Response
 */

import * as fc from 'fast-check';
import { Request, Response } from 'express';
import { sequelize } from '../config/database';
import Settings from '../models/Settings';
import { seedSettings } from '../seeders/settings.seeder';
import { updateSettingByKey, updateSettings } from './settings.controller';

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
function createMockRequest(params: any = {}, body: any = {}, user: any = { id: 'admin-id', role: 'admin' }): Partial<Request> {
  return {
    params,
    body,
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

// ============================================
// PROPERTY 19: Settings Update Response
// ============================================
describe('Property 19: Settings Update Response', () => {
  it('should return updated value for any valid string setting', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string().filter(s => s.trim().length > 0 && s.length < 100),
        async (value) => {
          const req = createMockRequest({ key: 'platform.name' }, { value });
          const res = createMockResponse();

          await updateSettingByKey(req as Request, res as Response);

          // Response should contain the updated value
          const call = (res.json as jest.Mock).mock.calls[0][0];
          expect(call.success).toBe(true);
          expect(call.data.value).toBe(value);
          expect(call.data.key).toBe('platform.name');
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should return updated value for any valid positive number setting', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: 1, max: 10000 }),
        async (value) => {
          const req = createMockRequest({ key: 'limits.max_exercise_attempts' }, { value });
          const res = createMockResponse();

          await updateSettingByKey(req as Request, res as Response);

          // Response should contain the updated value
          const call = (res.json as jest.Mock).mock.calls[0][0];
          expect(call.success).toBe(true);
          expect(call.data.value).toBe(value);
          expect(call.data.key).toBe('limits.max_exercise_attempts');
          expect(typeof call.data.value).toBe('number');
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should return updated value for any boolean setting', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.boolean(),
        async (value) => {
          const req = createMockRequest({ key: 'notifications.new_registrations' }, { value });
          const res = createMockResponse();

          await updateSettingByKey(req as Request, res as Response);

          // Response should contain the updated value
          const call = (res.json as jest.Mock).mock.calls[0][0];
          expect(call.success).toBe(true);
          expect(call.data.value).toBe(value);
          expect(call.data.key).toBe('notifications.new_registrations');
          expect(typeof call.data.value).toBe('boolean');
        }
      ),
      { numRuns: 50 }
    );
  });

  it('should return all updated values for multiple settings update', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string().filter(s => s.trim().length > 0 && s.length < 100),
        fc.integer({ min: 1, max: 1000 }),
        fc.boolean(),
        async (stringValue, numberValue, boolValue) => {
          const req = createMockRequest(
            {},
            {
              settings: [
                { key: 'platform.name', value: stringValue },
                { key: 'limits.max_exercise_attempts', value: numberValue },
                { key: 'notifications.new_registrations', value: boolValue },
              ],
            }
          );
          const res = createMockResponse();

          await updateSettings(req as Request, res as Response);

          // Response should contain all updated values
          const call = (res.json as jest.Mock).mock.calls[0][0];
          expect(call.success).toBe(true);
          expect(call.data).toHaveLength(3);

          // Find each setting in the response
          const platformName = call.data.find((s: any) => s.key === 'platform.name');
          const maxAttempts = call.data.find((s: any) => s.key === 'limits.max_exercise_attempts');
          const notifications = call.data.find((s: any) => s.key === 'notifications.new_registrations');

          expect(platformName.value).toBe(stringValue);
          expect(maxAttempts.value).toBe(numberValue);
          expect(notifications.value).toBe(boolValue);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should include metadata in response for any update', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string().filter(s => s.trim().length > 0 && s.length < 100),
        async (value) => {
          const req = createMockRequest({ key: 'platform.description' }, { value });
          const res = createMockResponse();

          await updateSettingByKey(req as Request, res as Response);

          // Response should include metadata
          const call = (res.json as jest.Mock).mock.calls[0][0];
          expect(call.success).toBe(true);
          expect(call.data).toHaveProperty('id');
          expect(call.data).toHaveProperty('key');
          expect(call.data).toHaveProperty('value');
          expect(call.data).toHaveProperty('type');
          expect(call.data).toHaveProperty('description');
          expect(call.data).toHaveProperty('category');
          expect(call.data).toHaveProperty('updatedAt');
          expect(call).toHaveProperty('message');
        }
      ),
      { numRuns: 50 }
    );
  });

  it('should preserve type information in response for any setting', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom(
          { key: 'platform.name', value: 'Test', expectedType: 'string' },
          { key: 'limits.max_exercise_attempts', value: 5, expectedType: 'number' },
          { key: 'notifications.new_registrations', value: true, expectedType: 'boolean' }
        ),
        async (setting) => {
          const req = createMockRequest({ key: setting.key }, { value: setting.value });
          const res = createMockResponse();

          await updateSettingByKey(req as Request, res as Response);

          // Response should preserve type information
          const call = (res.json as jest.Mock).mock.calls[0][0];
          expect(call.data.type).toBe(setting.expectedType);
          expect(typeof call.data.value).toBe(setting.expectedType);
        }
      ),
      { numRuns: 50 }
    );
  });

  it('should return consistent response structure for any valid update', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: 1, max: 100 }),
        async (value) => {
          const req = createMockRequest({ key: 'limits.max_session_time' }, { value });
          const res = createMockResponse();

          await updateSettingByKey(req as Request, res as Response);

          // Response should have consistent structure
          const call = (res.json as jest.Mock).mock.calls[0][0];
          expect(call).toMatchObject({
            success: true,
            data: expect.any(Object),
            message: expect.any(String),
          });
        }
      ),
      { numRuns: 100 }
    );
  });
});
