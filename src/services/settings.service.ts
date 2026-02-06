/**
 * Settings Service
 * Handles business logic for platform settings management
 */

import Settings from '../models/Settings';

/**
 * Interface for setting updates
 */
export interface SettingUpdate {
  key: string;
  value: any;
}

/**
 * Settings Service Class
 * Provides CRUD operations and validation for platform settings
 */
class SettingsService {
  /**
   * Get all settings from the database
   * @returns Array of all settings
   */
  async getAllSettings(): Promise<Settings[]> {
    return await Settings.findAll({
      order: [['category', 'ASC'], ['key', 'ASC']],
    });
  }

  /**
   * Get a single setting by its key
   * @param key - The unique key of the setting
   * @returns The setting or null if not found
   */
  async getSettingByKey(key: string): Promise<Settings | null> {
    return await Settings.findOne({ where: { key } });
  }

  /**
   * Get all settings in a specific category
   * @param category - The category to filter by
   * @returns Array of settings in the category
   */
  async getSettingsByCategory(category: 'general' | 'limits' | 'notifications'): Promise<Settings[]> {
    return await Settings.findAll({
      where: { category },
      order: [['key', 'ASC']],
    });
  }

  /**
   * Update a single setting by key
   * @param key - The unique key of the setting
   * @param value - The new value
   * @returns The updated setting
   * @throws Error if setting not found or validation fails
   */
  async updateSetting(key: string, value: any): Promise<Settings> {
    const setting = await Settings.findOne({ where: { key } });
    
    if (!setting) {
      throw new Error(`Setting not found: ${key}`);
    }

    // Validate the new value
    const isValid = await this.validateSettingValue(key, value, setting.type);
    if (!isValid) {
      throw new Error(`Invalid value for setting ${key}`);
    }

    // Update the value
    setting.setParsedValue(value);
    await setting.save();

    return setting;
  }

  /**
   * Update multiple settings at once
   * @param updates - Array of setting updates
   * @returns Array of updated settings
   * @throws Error if any setting not found or validation fails
   */
  async updateMultipleSettings(updates: SettingUpdate[]): Promise<Settings[]> {
    const updatedSettings: Settings[] = [];

    // Validate all updates first
    for (const update of updates) {
      const setting = await Settings.findOne({ where: { key: update.key } });
      
      if (!setting) {
        throw new Error(`Setting not found: ${update.key}`);
      }

      const isValid = await this.validateSettingValue(update.key, update.value, setting.type);
      if (!isValid) {
        throw new Error(`Invalid value for setting ${update.key}`);
      }
    }

    // If all validations pass, perform updates
    for (const update of updates) {
      const setting = await Settings.findOne({ where: { key: update.key } });
      if (setting) {
        setting.setParsedValue(update.value);
        await setting.save();
        updatedSettings.push(setting);
      }
    }

    return updatedSettings;
  }

  /**
   * Validate a setting value based on its key and type
   * @param key - The setting key
   * @param value - The value to validate
   * @param type - The expected type
   * @returns True if valid, false otherwise
   */
  async validateSettingValue(key: string, value: any, type: 'string' | 'number' | 'boolean' | 'json'): Promise<boolean> {
    // Type validation
    switch (type) {
      case 'string':
        if (typeof value !== 'string') return false;
        if (value.trim().length === 0) return false;
        break;
      
      case 'number':
        if (typeof value !== 'number' && typeof value !== 'string') return false;
        const numValue = typeof value === 'string' ? parseFloat(value) : value;
        if (isNaN(numValue)) return false;
        break;
      
      case 'boolean':
        if (typeof value !== 'boolean' && value !== 'true' && value !== 'false') return false;
        break;
      
      case 'json':
        if (typeof value === 'string') {
          try {
            JSON.parse(value);
          } catch {
            return false;
          }
        }
        break;
    }

    // Key-specific validation
    if (key.startsWith('limits.')) {
      // All limit values must be positive numbers
      const numValue = typeof value === 'string' ? parseFloat(value) : value;
      if (numValue <= 0) return false;
    }

    if (key === 'platform.contact_email') {
      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(String(value))) return false;
    }

    return true;
  }

  /**
   * Get default settings (from seeder)
   * @returns Object with default setting values
   */
  async getDefaultSettings(): Promise<Record<string, any>> {
    const settings = await this.getAllSettings();
    const defaults: Record<string, any> = {};

    for (const setting of settings) {
      defaults[setting.key] = setting.getParsedValue();
    }

    return defaults;
  }
}

export default new SettingsService();
