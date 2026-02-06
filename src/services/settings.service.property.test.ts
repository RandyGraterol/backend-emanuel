/**
 * Property-Based Tests for Settings Service
 * Feature: admin-reports-settings
 */

import * as fc from 'fast-check';
import { sequelize } from '../config/database';
import Settings from '../models/Settings';
import settingsService from './settings.service';
import { seedSettings } from '../seeders/settings.seeder';

beforeAll(async () => {
  await sequelize.sync({ force: true });
});

beforeEach(async () => {
  await Settings.destroy({ where: {}, truncate: true });
  await seedSettings();
});

afterAll(async () => {
  await sequelize.close();
});

// ============================================
// PROPERTY 12: Settings Validation
// ============================================
describe('Property 12: Settings Validation', () => {
  it('should reject invalid data types for settings', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom('platform.name', 'platform.description', 'platform.contact_email'),
        fc.oneof(fc.integer(), fc.boolean(), fc.object()),
        async (key, invalidValue) => {
          // For string settings, non-string values should be rejected
          const isValid = await settingsService.validateSettingValue(key, invalidValue, 'string');
          expect(isValid).toBe(false);
        }
      ),
      { numRuns: 50 }
    );
  });

  it('should reject invalid number formats for number settings', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom('limits.max_exercise_attempts', 'limits.max_session_time', 'limits.max_enrollments_per_student'),
        fc.string().filter(s => isNaN(parseFloat(s))),
        async (key, invalidValue) => {
          // For number settings, non-numeric strings should be rejected
          const isValid = await settingsService.validateSettingValue(key, invalidValue, 'number');
          expect(isValid).toBe(false);
        }
      ),
      { numRuns: 50 }
    );
  });

  it('should accept valid data types for settings', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string().filter(s => s.trim().length > 0),
        async (validString) => {
          // Valid strings should be accepted for string settings
          const isValid = await settingsService.validateSettingValue('platform.name', validString, 'string');
          expect(isValid).toBe(true);
        }
      ),
      { numRuns: 50 }
    );
  });

  it('should reject empty or whitespace-only strings', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string().filter(s => s.trim().length === 0),
        async (emptyString) => {
          // Empty or whitespace-only strings should be rejected
          const isValid = await settingsService.validateSettingValue('platform.name', emptyString, 'string');
          expect(isValid).toBe(false);
        }
      ),
      { numRuns: 30 }
    );
  });

  it('should reject invalid email formats', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string().filter(s => !s.includes('@') || !s.includes('.')),
        async (invalidEmail) => {
          // Strings without @ or . should be rejected for email settings
          const isValid = await settingsService.validateSettingValue('platform.contact_email', invalidEmail, 'string');
          expect(isValid).toBe(false);
        }
      ),
      { numRuns: 50 }
    );
  });

  it('should reject invalid JSON strings', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string().filter(s => {
          try {
            JSON.parse(s);
            return false;
          } catch {
            return true;
          }
        }),
        async (invalidJson) => {
          // Invalid JSON strings should be rejected
          const isValid = await settingsService.validateSettingValue('test.json', invalidJson, 'json');
          expect(isValid).toBe(false);
        }
      ),
      { numRuns: 50 }
    );
  });
});

// ============================================
// PROPERTY 14: Positive Number Validation
// ============================================
describe('Property 14: Positive Number Validation', () => {
  it('should accept positive numbers for limit settings', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom('limits.max_exercise_attempts', 'limits.max_session_time', 'limits.max_enrollments_per_student'),
        fc.integer({ min: 1, max: 10000 }),
        async (key, positiveNumber) => {
          // Positive numbers should be accepted for limit settings
          const isValid = await settingsService.validateSettingValue(key, positiveNumber, 'number');
          expect(isValid).toBe(true);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should reject zero for limit settings', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom('limits.max_exercise_attempts', 'limits.max_session_time', 'limits.max_enrollments_per_student'),
        async (key) => {
          // Zero should be rejected for limit settings
          const isValid = await settingsService.validateSettingValue(key, 0, 'number');
          expect(isValid).toBe(false);
        }
      ),
      { numRuns: 30 }
    );
  });

  it('should reject negative numbers for limit settings', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom('limits.max_exercise_attempts', 'limits.max_session_time', 'limits.max_enrollments_per_student'),
        fc.integer({ min: -10000, max: -1 }),
        async (key, negativeNumber) => {
          // Negative numbers should be rejected for limit settings
          const isValid = await settingsService.validateSettingValue(key, negativeNumber, 'number');
          expect(isValid).toBe(false);
        }
      ),
      { numRuns: 100 }
    );
  });
});

// ============================================
// PROPERTY 13: Settings Persistence Round-Trip
// ============================================
describe('Property 13: Settings Persistence Round-Trip', () => {
  it('should persist and retrieve string values correctly', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string().filter(s => s.trim().length > 0 && s.length < 100),
        async (value) => {
          // Update setting with a string value
          await settingsService.updateSetting('platform.name', value);
          
          // Retrieve the setting
          const retrieved = await settingsService.getSettingByKey('platform.name');
          
          // The retrieved value should match the original
          expect(retrieved?.getParsedValue()).toBe(value);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should persist and retrieve number values correctly', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: 1, max: 10000 }),
        async (value) => {
          // Update setting with a number value
          await settingsService.updateSetting('limits.max_exercise_attempts', value);
          
          // Retrieve the setting
          const retrieved = await settingsService.getSettingByKey('limits.max_exercise_attempts');
          
          // The retrieved value should match the original
          expect(retrieved?.getParsedValue()).toBe(value);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should persist and retrieve boolean values correctly', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.boolean(),
        async (value) => {
          // Update setting with a boolean value
          await settingsService.updateSetting('notifications.new_registrations', value);
          
          // Retrieve the setting
          const retrieved = await settingsService.getSettingByKey('notifications.new_registrations');
          
          // The retrieved value should match the original
          expect(retrieved?.getParsedValue()).toBe(value);
        }
      ),
      { numRuns: 50 }
    );
  });

  it('should persist and retrieve JSON values correctly', async () => {
    // First, create a JSON setting for testing
    await Settings.create({
      key: 'test.json_setting',
      value: '{}',
      type: 'json',
      description: 'Test JSON setting',
      category: 'general',
    });

    await fc.assert(
      fc.asyncProperty(
        fc.object().filter(obj => JSON.stringify(obj) === JSON.stringify(JSON.parse(JSON.stringify(obj)))),
        async (value) => {
          // Update setting with a JSON value
          await settingsService.updateSetting('test.json_setting', value);
          
          // Retrieve the setting
          const retrieved = await settingsService.getSettingByKey('test.json_setting');
          
          // The retrieved value should match the original (after JSON round-trip)
          expect(retrieved?.getParsedValue()).toEqual(JSON.parse(JSON.stringify(value)));
        }
      ),
      { numRuns: 50 }
    );
  });

  it('should handle multiple round-trips without data loss', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.array(fc.integer({ min: 1, max: 100 }), { minLength: 1, maxLength: 10 }),
        async (values) => {
          // Perform multiple updates with different values
          for (const value of values) {
            await settingsService.updateSetting('limits.max_exercise_attempts', value);
            
            // Verify each update
            const retrieved = await settingsService.getSettingByKey('limits.max_exercise_attempts');
            expect(retrieved?.getParsedValue()).toBe(value);
          }
        }
      ),
      { numRuns: 50 }
    );
  });

  it('should maintain type consistency across round-trips', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: 1, max: 10000 }),
        async (value) => {
          // Update setting
          await settingsService.updateSetting('limits.max_session_time', value);
          
          // Retrieve the setting
          const retrieved = await settingsService.getSettingByKey('limits.max_session_time');
          const parsedValue = retrieved?.getParsedValue();
          
          // Type should be preserved
          expect(typeof parsedValue).toBe('number');
          expect(parsedValue).toBe(value);
        }
      ),
      { numRuns: 100 }
    );
  });
});
