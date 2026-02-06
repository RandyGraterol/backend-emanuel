/**
 * Unit Tests for Settings Service
 */

import { sequelize } from '../config/database';
import Settings from '../models/Settings';
import settingsService from './settings.service';
import { seedSettings } from '../seeders/settings.seeder';

beforeAll(async () => {
  await sequelize.sync({ force: true });
  await seedSettings();
});

afterEach(async () => {
  // Reset to default settings after each test
  await Settings.destroy({ where: {}, truncate: true });
  await seedSettings();
});

afterAll(async () => {
  await sequelize.close();
});

describe('SettingsService - getAllSettings', () => {
  it('should return all settings ordered by category and key', async () => {
    const settings = await settingsService.getAllSettings();
    
    expect(settings).toHaveLength(9);
    expect(settings[0].category).toBe('general');
    expect(settings[settings.length - 1].category).toBe('notifications');
  });

  it('should return empty array when no settings exist', async () => {
    await Settings.destroy({ where: {}, truncate: true });
    
    const settings = await settingsService.getAllSettings();
    
    expect(settings).toHaveLength(0);
  });
});

describe('SettingsService - getSettingByKey', () => {
  it('should return a setting when key exists', async () => {
    const setting = await settingsService.getSettingByKey('platform.name');
    
    expect(setting).not.toBeNull();
    expect(setting?.key).toBe('platform.name');
    expect(setting?.value).toBe('MathLearn');
  });

  it('should return null when key does not exist', async () => {
    const setting = await settingsService.getSettingByKey('nonexistent.key');
    
    expect(setting).toBeNull();
  });

  it('should return setting with correct parsed value', async () => {
    const setting = await settingsService.getSettingByKey('limits.max_exercise_attempts');
    
    expect(setting).not.toBeNull();
    expect(setting?.getParsedValue()).toBe(3);
    expect(typeof setting?.getParsedValue()).toBe('number');
  });
});

describe('SettingsService - getSettingsByCategory', () => {
  it('should return all general settings', async () => {
    const settings = await settingsService.getSettingsByCategory('general');
    
    expect(settings).toHaveLength(3);
    expect(settings.every(s => s.category === 'general')).toBe(true);
  });

  it('should return all limits settings', async () => {
    const settings = await settingsService.getSettingsByCategory('limits');
    
    expect(settings).toHaveLength(3);
    expect(settings.every(s => s.category === 'limits')).toBe(true);
  });

  it('should return all notifications settings', async () => {
    const settings = await settingsService.getSettingsByCategory('notifications');
    
    expect(settings).toHaveLength(3);
    expect(settings.every(s => s.category === 'notifications')).toBe(true);
  });

  it('should return empty array for category with no settings', async () => {
    await Settings.destroy({ where: { category: 'general' } });
    
    const settings = await settingsService.getSettingsByCategory('general');
    
    expect(settings).toHaveLength(0);
  });
});

describe('SettingsService - updateSetting', () => {
  it('should update a string setting successfully', async () => {
    const updated = await settingsService.updateSetting('platform.name', 'New Platform Name');
    
    expect(updated.value).toBe('New Platform Name');
    expect(updated.getParsedValue()).toBe('New Platform Name');
  });

  it('should update a number setting successfully', async () => {
    const updated = await settingsService.updateSetting('limits.max_exercise_attempts', 5);
    
    expect(updated.getParsedValue()).toBe(5);
  });

  it('should update a boolean setting successfully', async () => {
    const updated = await settingsService.updateSetting('notifications.new_registrations', false);
    
    expect(updated.getParsedValue()).toBe(false);
  });

  it('should throw error when setting key does not exist', async () => {
    await expect(
      settingsService.updateSetting('nonexistent.key', 'value')
    ).rejects.toThrow('Setting not found: nonexistent.key');
  });

  it('should throw error when value is invalid', async () => {
    await expect(
      settingsService.updateSetting('limits.max_exercise_attempts', -5)
    ).rejects.toThrow('Invalid value for setting limits.max_exercise_attempts');
  });

  it('should throw error when email format is invalid', async () => {
    await expect(
      settingsService.updateSetting('platform.contact_email', 'invalid-email')
    ).rejects.toThrow('Invalid value for setting platform.contact_email');
  });
});

describe('SettingsService - updateMultipleSettings', () => {
  it('should update multiple settings successfully', async () => {
    const updates = [
      { key: 'platform.name', value: 'Updated Name' },
      { key: 'limits.max_exercise_attempts', value: 5 },
      { key: 'notifications.new_registrations', value: false },
    ];

    const updated = await settingsService.updateMultipleSettings(updates);
    
    expect(updated).toHaveLength(3);
    expect(updated[0].getParsedValue()).toBe('Updated Name');
    expect(updated[1].getParsedValue()).toBe(5);
    expect(updated[2].getParsedValue()).toBe(false);
  });

  it('should throw error if any setting key does not exist', async () => {
    const updates = [
      { key: 'platform.name', value: 'Updated Name' },
      { key: 'nonexistent.key', value: 'value' },
    ];

    await expect(
      settingsService.updateMultipleSettings(updates)
    ).rejects.toThrow('Setting not found: nonexistent.key');
  });

  it('should throw error if any value is invalid', async () => {
    const updates = [
      { key: 'platform.name', value: 'Updated Name' },
      { key: 'limits.max_exercise_attempts', value: -5 },
    ];

    await expect(
      settingsService.updateMultipleSettings(updates)
    ).rejects.toThrow('Invalid value for setting limits.max_exercise_attempts');
  });

  it('should not update any settings if validation fails (atomic)', async () => {
    const updates = [
      { key: 'platform.name', value: 'Updated Name' },
      { key: 'limits.max_exercise_attempts', value: -5 },
    ];

    await expect(
      settingsService.updateMultipleSettings(updates)
    ).rejects.toThrow();

    // Verify first setting was not updated
    const setting = await settingsService.getSettingByKey('platform.name');
    expect(setting?.getParsedValue()).toBe('MathLearn');
  });

  it('should handle empty updates array', async () => {
    const updated = await settingsService.updateMultipleSettings([]);
    
    expect(updated).toHaveLength(0);
  });
});

describe('SettingsService - validateSettingValue', () => {
  it('should validate string type correctly', async () => {
    expect(await settingsService.validateSettingValue('test.key', 'valid string', 'string')).toBe(true);
    expect(await settingsService.validateSettingValue('test.key', '', 'string')).toBe(false);
    expect(await settingsService.validateSettingValue('test.key', '   ', 'string')).toBe(false);
    expect(await settingsService.validateSettingValue('test.key', 123, 'string')).toBe(false);
  });

  it('should validate number type correctly', async () => {
    expect(await settingsService.validateSettingValue('test.key', 123, 'number')).toBe(true);
    expect(await settingsService.validateSettingValue('test.key', '456', 'number')).toBe(true);
    expect(await settingsService.validateSettingValue('test.key', 0, 'number')).toBe(true);
    expect(await settingsService.validateSettingValue('test.key', -10, 'number')).toBe(true);
    expect(await settingsService.validateSettingValue('test.key', 'abc', 'number')).toBe(false);
  });

  it('should validate boolean type correctly', async () => {
    expect(await settingsService.validateSettingValue('test.key', true, 'boolean')).toBe(true);
    expect(await settingsService.validateSettingValue('test.key', false, 'boolean')).toBe(true);
    expect(await settingsService.validateSettingValue('test.key', 'true', 'boolean')).toBe(true);
    expect(await settingsService.validateSettingValue('test.key', 'false', 'boolean')).toBe(true);
    expect(await settingsService.validateSettingValue('test.key', 'yes', 'boolean')).toBe(false);
    expect(await settingsService.validateSettingValue('test.key', 1, 'boolean')).toBe(false);
  });

  it('should validate json type correctly', async () => {
    expect(await settingsService.validateSettingValue('test.key', { key: 'value' }, 'json')).toBe(true);
    expect(await settingsService.validateSettingValue('test.key', '{"key":"value"}', 'json')).toBe(true);
    expect(await settingsService.validateSettingValue('test.key', 'invalid json', 'json')).toBe(false);
  });

  it('should validate positive numbers for limits settings', async () => {
    expect(await settingsService.validateSettingValue('limits.max_exercise_attempts', 5, 'number')).toBe(true);
    expect(await settingsService.validateSettingValue('limits.max_exercise_attempts', 0, 'number')).toBe(false);
    expect(await settingsService.validateSettingValue('limits.max_exercise_attempts', -5, 'number')).toBe(false);
  });

  it('should validate email format for contact_email', async () => {
    expect(await settingsService.validateSettingValue('platform.contact_email', 'test@example.com', 'string')).toBe(true);
    expect(await settingsService.validateSettingValue('platform.contact_email', 'user+tag@domain.co.uk', 'string')).toBe(true);
    expect(await settingsService.validateSettingValue('platform.contact_email', 'invalid-email', 'string')).toBe(false);
    expect(await settingsService.validateSettingValue('platform.contact_email', '@example.com', 'string')).toBe(false);
    expect(await settingsService.validateSettingValue('platform.contact_email', 'test@', 'string')).toBe(false);
  });
});

describe('SettingsService - getDefaultSettings', () => {
  it('should return all settings as key-value object', async () => {
    const defaults = await settingsService.getDefaultSettings();
    
    expect(defaults['platform.name']).toBeDefined();
    expect(defaults['limits.max_exercise_attempts']).toBeDefined();
    expect(defaults['notifications.new_registrations']).toBeDefined();
    expect(Object.keys(defaults)).toHaveLength(9);
  });

  it('should return parsed values in correct types', async () => {
    const defaults = await settingsService.getDefaultSettings();
    
    expect(typeof defaults['platform.name']).toBe('string');
    expect(typeof defaults['limits.max_exercise_attempts']).toBe('number');
    expect(typeof defaults['notifications.new_registrations']).toBe('boolean');
  });

  it('should return empty object when no settings exist', async () => {
    await Settings.destroy({ where: {}, truncate: true });
    
    const defaults = await settingsService.getDefaultSettings();
    
    expect(defaults).toEqual({});
  });
});
