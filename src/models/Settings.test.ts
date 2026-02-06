import { sequelize } from '../config/database';
import Settings from './Settings';

describe('Settings Model', () => {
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

  describe('Creation and Validation', () => {
    test('should create a setting with valid data', async () => {
      const setting = await Settings.create({
        key: 'platform.name',
        value: 'MathLearn',
        type: 'string',
        description: 'Platform name',
        category: 'general',
      });

      expect(setting.id).toBeDefined();
      expect(setting.key).toBe('platform.name');
      expect(setting.value).toBe('MathLearn');
      expect(setting.type).toBe('string');
      expect(setting.description).toBe('Platform name');
      expect(setting.category).toBe('general');
      expect(setting.createdAt).toBeDefined();
      expect(setting.updatedAt).toBeDefined();
    });

    test('should create settings with different types', async () => {
      const stringSetting = await Settings.create({
        key: 'platform.name',
        value: 'MathLearn',
        type: 'string',
        description: 'Platform name',
        category: 'general',
      });

      const numberSetting = await Settings.create({
        key: 'limits.max_attempts',
        value: '3',
        type: 'number',
        description: 'Max attempts',
        category: 'limits',
      });

      const booleanSetting = await Settings.create({
        key: 'notifications.enabled',
        value: 'true',
        type: 'boolean',
        description: 'Notifications enabled',
        category: 'notifications',
      });

      const jsonSetting = await Settings.create({
        key: 'config.options',
        value: JSON.stringify({ option1: true, option2: false }),
        type: 'json',
        description: 'Config options',
        category: 'general',
      });

      expect(stringSetting.type).toBe('string');
      expect(numberSetting.type).toBe('number');
      expect(booleanSetting.type).toBe('boolean');
      expect(jsonSetting.type).toBe('json');
    });

    test('should create settings with different categories', async () => {
      const generalSetting = await Settings.create({
        key: 'platform.name',
        value: 'MathLearn',
        type: 'string',
        description: 'Platform name',
        category: 'general',
      });

      const limitsSetting = await Settings.create({
        key: 'limits.max_attempts',
        value: '3',
        type: 'number',
        description: 'Max attempts',
        category: 'limits',
      });

      const notificationsSetting = await Settings.create({
        key: 'notifications.enabled',
        value: 'true',
        type: 'boolean',
        description: 'Notifications enabled',
        category: 'notifications',
      });

      expect(generalSetting.category).toBe('general');
      expect(limitsSetting.category).toBe('limits');
      expect(notificationsSetting.category).toBe('notifications');
    });

    test('should fail to create setting without key', async () => {
      await expect(
        Settings.create({
          key: '',
          value: 'test',
          type: 'string',
          description: 'Test',
          category: 'general',
        } as any)
      ).rejects.toThrow();
    });

    test('should fail to create setting without description', async () => {
      await expect(
        Settings.create({
          key: 'test.key',
          value: 'test',
          type: 'string',
          description: '',
          category: 'general',
        } as any)
      ).rejects.toThrow();
    });
  });

  describe('Unique Key Constraint', () => {
    test('should enforce unique key constraint', async () => {
      await Settings.create({
        key: 'platform.name',
        value: 'MathLearn',
        type: 'string',
        description: 'Platform name',
        category: 'general',
      });

      // Intentar crear otro setting con la misma key debe fallar
      await expect(
        Settings.create({
          key: 'platform.name',
          value: 'Different Value',
          type: 'string',
          description: 'Different description',
          category: 'general',
        })
      ).rejects.toThrow();
    });

    test('should allow different keys', async () => {
      const setting1 = await Settings.create({
        key: 'platform.name',
        value: 'MathLearn',
        type: 'string',
        description: 'Platform name',
        category: 'general',
      });

      const setting2 = await Settings.create({
        key: 'platform.description',
        value: 'Educational platform',
        type: 'string',
        description: 'Platform description',
        category: 'general',
      });

      expect(setting1.key).not.toBe(setting2.key);
      expect(setting1.id).not.toBe(setting2.id);
    });
  });

  describe('getParsedValue method', () => {
    test('should parse string values correctly', async () => {
      const setting = await Settings.create({
        key: 'platform.name',
        value: 'MathLearn',
        type: 'string',
        description: 'Platform name',
        category: 'general',
      });

      const parsed = setting.getParsedValue();
      expect(parsed).toBe('MathLearn');
      expect(typeof parsed).toBe('string');
    });

    test('should parse number values correctly', async () => {
      const setting = await Settings.create({
        key: 'limits.max_attempts',
        value: '3',
        type: 'number',
        description: 'Max attempts',
        category: 'limits',
      });

      const parsed = setting.getParsedValue();
      expect(parsed).toBe(3);
      expect(typeof parsed).toBe('number');
    });

    test('should parse boolean values correctly', async () => {
      const trueSetting = await Settings.create({
        key: 'notifications.enabled',
        value: 'true',
        type: 'boolean',
        description: 'Notifications enabled',
        category: 'notifications',
      });

      const falseSetting = await Settings.create({
        key: 'notifications.disabled',
        value: 'false',
        type: 'boolean',
        description: 'Notifications disabled',
        category: 'notifications',
      });

      expect(trueSetting.getParsedValue()).toBe(true);
      expect(typeof trueSetting.getParsedValue()).toBe('boolean');
      
      expect(falseSetting.getParsedValue()).toBe(false);
      expect(typeof falseSetting.getParsedValue()).toBe('boolean');
    });

    test('should parse json values correctly', async () => {
      const jsonData = { option1: true, option2: 'value', option3: 123 };
      const setting = await Settings.create({
        key: 'config.options',
        value: JSON.stringify(jsonData),
        type: 'json',
        description: 'Config options',
        category: 'general',
      });

      const parsed = setting.getParsedValue();
      expect(parsed).toEqual(jsonData);
      expect(typeof parsed).toBe('object');
    });

    test('should return null for invalid json', async () => {
      const setting = await Settings.create({
        key: 'config.invalid',
        value: 'invalid json {',
        type: 'json',
        description: 'Invalid JSON',
        category: 'general',
      });

      const parsed = setting.getParsedValue();
      expect(parsed).toBeNull();
    });

    test('should parse decimal numbers correctly', async () => {
      const setting = await Settings.create({
        key: 'limits.timeout',
        value: '3.14',
        type: 'number',
        description: 'Timeout value',
        category: 'limits',
      });

      const parsed = setting.getParsedValue();
      expect(parsed).toBe(3.14);
      expect(typeof parsed).toBe('number');
    });
  });

  describe('setParsedValue method', () => {
    test('should set string values correctly', async () => {
      const setting = await Settings.create({
        key: 'platform.name',
        value: 'Initial',
        type: 'string',
        description: 'Platform name',
        category: 'general',
      });

      setting.setParsedValue('Updated Name');
      await setting.save();

      expect(setting.value).toBe('Updated Name');
      expect(setting.getParsedValue()).toBe('Updated Name');
    });

    test('should set number values correctly', async () => {
      const setting = await Settings.create({
        key: 'limits.max_attempts',
        value: '3',
        type: 'number',
        description: 'Max attempts',
        category: 'limits',
      });

      setting.setParsedValue(5);
      await setting.save();

      expect(setting.value).toBe('5');
      expect(setting.getParsedValue()).toBe(5);
    });

    test('should set boolean values correctly', async () => {
      const setting = await Settings.create({
        key: 'notifications.enabled',
        value: 'false',
        type: 'boolean',
        description: 'Notifications enabled',
        category: 'notifications',
      });

      setting.setParsedValue(true);
      await setting.save();

      expect(setting.value).toBe('true');
      expect(setting.getParsedValue()).toBe(true);
    });

    test('should set json values correctly', async () => {
      const setting = await Settings.create({
        key: 'config.options',
        value: '{}',
        type: 'json',
        description: 'Config options',
        category: 'general',
      });

      const newData = { option1: true, option2: 'value' };
      setting.setParsedValue(newData);
      await setting.save();

      expect(setting.value).toBe(JSON.stringify(newData));
      expect(setting.getParsedValue()).toEqual(newData);
    });
  });

  describe('Update operations', () => {
    test('should update setting value', async () => {
      const setting = await Settings.create({
        key: 'platform.name',
        value: 'MathLearn',
        type: 'string',
        description: 'Platform name',
        category: 'general',
      });

      await setting.update({ value: 'Updated MathLearn' });

      const updated = await Settings.findByPk(setting.id);
      expect(updated!.value).toBe('Updated MathLearn');
    });

    test('should update timestamps on update', async () => {
      const setting = await Settings.create({
        key: 'platform.name',
        value: 'MathLearn',
        type: 'string',
        description: 'Platform name',
        category: 'general',
      });

      const originalUpdatedAt = setting.updatedAt;

      // Esperar un poco para asegurar que el timestamp cambie
      await new Promise(resolve => setTimeout(resolve, 10));

      await setting.update({ value: 'Updated' });

      expect(setting.updatedAt.getTime()).toBeGreaterThan(originalUpdatedAt.getTime());
    });
  });

  describe('Query operations', () => {
    test('should find setting by key', async () => {
      await Settings.create({
        key: 'platform.name',
        value: 'MathLearn',
        type: 'string',
        description: 'Platform name',
        category: 'general',
      });

      const found = await Settings.findOne({ where: { key: 'platform.name' } });
      expect(found).not.toBeNull();
      expect(found!.value).toBe('MathLearn');
    });

    test('should find settings by category', async () => {
      await Settings.create({
        key: 'platform.name',
        value: 'MathLearn',
        type: 'string',
        description: 'Platform name',
        category: 'general',
      });

      await Settings.create({
        key: 'limits.max_attempts',
        value: '3',
        type: 'number',
        description: 'Max attempts',
        category: 'limits',
      });

      await Settings.create({
        key: 'platform.description',
        value: 'Educational platform',
        type: 'string',
        description: 'Platform description',
        category: 'general',
      });

      const generalSettings = await Settings.findAll({ where: { category: 'general' } });
      expect(generalSettings).toHaveLength(2);
      expect(generalSettings.every(s => s.category === 'general')).toBe(true);
    });

    test('should delete setting', async () => {
      const setting = await Settings.create({
        key: 'platform.name',
        value: 'MathLearn',
        type: 'string',
        description: 'Platform name',
        category: 'general',
      });

      await setting.destroy();

      const found = await Settings.findByPk(setting.id);
      expect(found).toBeNull();
    });
  });
});
