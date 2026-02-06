import { sequelize } from '../config/database';
import Settings from '../models/Settings';
import { seedSettings, resetSettings, DEFAULT_SETTINGS, getSetting, updateSetting } from './settings.seeder';

describe('Settings Seeder', () => {
  // Configurar base de datos en memoria para tests
  beforeAll(async () => {
    await sequelize.sync({ force: true });
  });

  afterAll(async () => {
    await sequelize.close();
  });

  beforeEach(async () => {
    await Settings.destroy({ where: {}, truncate: true });
  });

  describe('DEFAULT_SETTINGS constant', () => {
    test('should have 9 default settings', () => {
      expect(DEFAULT_SETTINGS).toHaveLength(9);
    });

    test('should have 3 general settings', () => {
      const generalSettings = DEFAULT_SETTINGS.filter(s => s.category === 'general');
      expect(generalSettings).toHaveLength(3);
    });

    test('should have 3 limits settings', () => {
      const limitsSettings = DEFAULT_SETTINGS.filter(s => s.category === 'limits');
      expect(limitsSettings).toHaveLength(3);
    });

    test('should have 3 notifications settings', () => {
      const notificationsSettings = DEFAULT_SETTINGS.filter(s => s.category === 'notifications');
      expect(notificationsSettings).toHaveLength(3);
    });

    test('should have all required general settings', () => {
      const generalKeys = DEFAULT_SETTINGS
        .filter(s => s.category === 'general')
        .map(s => s.key);
      
      expect(generalKeys).toContain('platform.name');
      expect(generalKeys).toContain('platform.description');
      expect(generalKeys).toContain('platform.contact_email');
    });

    test('should have all required limits settings', () => {
      const limitsKeys = DEFAULT_SETTINGS
        .filter(s => s.category === 'limits')
        .map(s => s.key);
      
      expect(limitsKeys).toContain('limits.max_exercise_attempts');
      expect(limitsKeys).toContain('limits.max_session_time');
      expect(limitsKeys).toContain('limits.max_enrollments_per_student');
    });

    test('should have all required notifications settings', () => {
      const notificationsKeys = DEFAULT_SETTINGS
        .filter(s => s.category === 'notifications')
        .map(s => s.key);
      
      expect(notificationsKeys).toContain('notifications.new_registrations');
      expect(notificationsKeys).toContain('notifications.course_completions');
      expect(notificationsKeys).toContain('notifications.exercise_completions');
    });

    test('should have correct default values', () => {
      const platformName = DEFAULT_SETTINGS.find(s => s.key === 'platform.name');
      expect(platformName?.value).toBe('MathLearn');

      const maxAttempts = DEFAULT_SETTINGS.find(s => s.key === 'limits.max_exercise_attempts');
      expect(maxAttempts?.value).toBe('3');

      const newRegistrations = DEFAULT_SETTINGS.find(s => s.key === 'notifications.new_registrations');
      expect(newRegistrations?.value).toBe('true');
    });

    test('should have correct types', () => {
      const platformName = DEFAULT_SETTINGS.find(s => s.key === 'platform.name');
      expect(platformName?.type).toBe('string');

      const maxAttempts = DEFAULT_SETTINGS.find(s => s.key === 'limits.max_exercise_attempts');
      expect(maxAttempts?.type).toBe('number');

      const newRegistrations = DEFAULT_SETTINGS.find(s => s.key === 'notifications.new_registrations');
      expect(newRegistrations?.type).toBe('boolean');
    });

    test('should have descriptions for all settings', () => {
      DEFAULT_SETTINGS.forEach(setting => {
        expect(setting.description).toBeDefined();
        expect(setting.description.length).toBeGreaterThan(0);
      });
    });
  });

  describe('seedSettings function', () => {
    test('should create all default settings when database is empty', async () => {
      await seedSettings();

      const allSettings = await Settings.findAll();
      expect(allSettings).toHaveLength(9);
    });

    test('should create settings with correct keys', async () => {
      await seedSettings();

      const keys = (await Settings.findAll()).map(s => s.key);
      
      expect(keys).toContain('platform.name');
      expect(keys).toContain('platform.description');
      expect(keys).toContain('platform.contact_email');
      expect(keys).toContain('limits.max_exercise_attempts');
      expect(keys).toContain('limits.max_session_time');
      expect(keys).toContain('limits.max_enrollments_per_student');
      expect(keys).toContain('notifications.new_registrations');
      expect(keys).toContain('notifications.course_completions');
      expect(keys).toContain('notifications.exercise_completions');
    });

    test('should create settings with correct values', async () => {
      await seedSettings();

      const platformName = await Settings.findOne({ where: { key: 'platform.name' } });
      expect(platformName?.value).toBe('MathLearn');

      const maxAttempts = await Settings.findOne({ where: { key: 'limits.max_exercise_attempts' } });
      expect(maxAttempts?.value).toBe('3');

      const newRegistrations = await Settings.findOne({ where: { key: 'notifications.new_registrations' } });
      expect(newRegistrations?.value).toBe('true');
    });

    test('should create settings with correct types', async () => {
      await seedSettings();

      const platformName = await Settings.findOne({ where: { key: 'platform.name' } });
      expect(platformName?.type).toBe('string');

      const maxAttempts = await Settings.findOne({ where: { key: 'limits.max_exercise_attempts' } });
      expect(maxAttempts?.type).toBe('number');

      const newRegistrations = await Settings.findOne({ where: { key: 'notifications.new_registrations' } });
      expect(newRegistrations?.type).toBe('boolean');
    });

    test('should create settings with correct categories', async () => {
      await seedSettings();

      const generalSettings = await Settings.findAll({ where: { category: 'general' } });
      expect(generalSettings).toHaveLength(3);

      const limitsSettings = await Settings.findAll({ where: { category: 'limits' } });
      expect(limitsSettings).toHaveLength(3);

      const notificationsSettings = await Settings.findAll({ where: { category: 'notifications' } });
      expect(notificationsSettings).toHaveLength(3);
    });

    test('should not duplicate settings if run twice', async () => {
      await seedSettings();
      await seedSettings(); // Run again

      const allSettings = await Settings.findAll();
      expect(allSettings).toHaveLength(9); // Should still be 9, not 18
    });

    test('should skip existing settings', async () => {
      // Create one setting manually
      await Settings.create({
        key: 'platform.name',
        value: 'Custom Name',
        type: 'string',
        description: 'Custom description',
        category: 'general',
      });

      await seedSettings();

      // Should have 9 total (1 existing + 8 new)
      const allSettings = await Settings.findAll();
      expect(allSettings).toHaveLength(9);

      // The existing one should not be overwritten
      const platformName = await Settings.findOne({ where: { key: 'platform.name' } });
      expect(platformName?.value).toBe('Custom Name');
    });
  });

  describe('resetSettings function', () => {
    test('should delete all existing settings', async () => {
      // Create some settings
      await Settings.create({
        key: 'custom.setting',
        value: 'custom value',
        type: 'string',
        description: 'Custom setting',
        category: 'general',
      });

      await resetSettings();

      // Should only have default settings, not the custom one
      const customSetting = await Settings.findOne({ where: { key: 'custom.setting' } });
      expect(customSetting).toBeNull();
    });

    test('should create all default settings', async () => {
      await resetSettings();

      const allSettings = await Settings.findAll();
      expect(allSettings).toHaveLength(9);
    });

    test('should overwrite existing settings with defaults', async () => {
      // Create a setting with different value
      await Settings.create({
        key: 'platform.name',
        value: 'Custom Name',
        type: 'string',
        description: 'Custom description',
        category: 'general',
      });

      await resetSettings();

      // Should be reset to default
      const platformName = await Settings.findOne({ where: { key: 'platform.name' } });
      expect(platformName?.value).toBe('MathLearn');
    });
  });

  describe('getSetting function', () => {
    beforeEach(async () => {
      await seedSettings();
    });

    test('should get string setting', async () => {
      const value = await getSetting('platform.name');
      expect(value).toBe('MathLearn');
      expect(typeof value).toBe('string');
    });

    test('should get number setting', async () => {
      const value = await getSetting('limits.max_exercise_attempts');
      expect(value).toBe(3);
      expect(typeof value).toBe('number');
    });

    test('should get boolean setting', async () => {
      const value = await getSetting('notifications.new_registrations');
      expect(value).toBe(true);
      expect(typeof value).toBe('boolean');
    });

    test('should throw error for non-existent setting', async () => {
      await expect(getSetting('non.existent.key')).rejects.toThrow('Setting not found');
    });
  });

  describe('updateSetting function', () => {
    beforeEach(async () => {
      await seedSettings();
    });

    test('should update string setting', async () => {
      await updateSetting('platform.name', 'New Name');

      const value = await getSetting('platform.name');
      expect(value).toBe('New Name');
    });

    test('should update number setting', async () => {
      await updateSetting('limits.max_exercise_attempts', 5);

      const value = await getSetting('limits.max_exercise_attempts');
      expect(value).toBe(5);
    });

    test('should update boolean setting', async () => {
      await updateSetting('notifications.new_registrations', false);

      const value = await getSetting('notifications.new_registrations');
      expect(value).toBe(false);
    });

    test('should throw error for non-existent setting', async () => {
      await expect(updateSetting('non.existent.key', 'value')).rejects.toThrow('Setting not found');
    });

    test('should return updated setting', async () => {
      const updated = await updateSetting('platform.name', 'Updated Name');

      expect(updated).toBeDefined();
      expect(updated.key).toBe('platform.name');
      expect(updated.value).toBe('Updated Name');
    });
  });

  describe('Integration: Full workflow', () => {
    test('should seed, get, update, and verify settings', async () => {
      // 1. Seed settings
      await seedSettings();
      const initialCount = await Settings.count();
      expect(initialCount).toBe(9);

      // 2. Get a setting
      const initialValue = await getSetting('platform.name');
      expect(initialValue).toBe('MathLearn');

      // 3. Update the setting
      await updateSetting('platform.name', 'Updated Platform');

      // 4. Verify the update
      const updatedValue = await getSetting('platform.name');
      expect(updatedValue).toBe('Updated Platform');

      // 5. Reset settings
      await resetSettings();

      // 6. Verify reset
      const resetValue = await getSetting('platform.name');
      expect(resetValue).toBe('MathLearn');
    });
  });
});
