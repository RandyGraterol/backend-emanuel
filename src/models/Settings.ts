import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database';
import { SettingsAttributes, SettingsCreationAttributes } from '../types/models';

/**
 * Modelo Settings - Representa las configuraciones de la plataforma
 */
class Settings extends Model<SettingsAttributes, SettingsCreationAttributes> implements SettingsAttributes {
  public id!: string;
  public key!: string;
  public value!: string;
  public type!: 'string' | 'number' | 'boolean' | 'json';
  public description!: string;
  public category!: 'general' | 'limits' | 'notifications';
  
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  /**
   * Obtiene el valor parseado según el tipo
   * @returns El valor en su tipo correcto
   */
  public getParsedValue(): any {
    switch (this.type) {
      case 'number':
        return parseFloat(this.value);
      case 'boolean':
        return this.value === 'true';
      case 'json':
        try {
          return JSON.parse(this.value);
        } catch {
          return null;
        }
      case 'string':
      default:
        return this.value;
    }
  }

  /**
   * Establece el valor convirtiéndolo a string
   * @param value El valor a establecer
   */
  public setParsedValue(value: any): void {
    if (this.type === 'json') {
      this.value = JSON.stringify(value);
    } else {
      this.value = String(value);
    }
  }
}

Settings.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    key: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        notEmpty: {
          msg: 'Key cannot be empty',
        },
      },
    },
    value: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    type: {
      type: DataTypes.ENUM('string', 'number', 'boolean', 'json'),
      allowNull: false,
      defaultValue: 'string',
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        notEmpty: {
          msg: 'Description cannot be empty',
        },
      },
    },
    category: {
      type: DataTypes.ENUM('general', 'limits', 'notifications'),
      allowNull: false,
      validate: {
        notEmpty: {
          msg: 'Category cannot be empty',
        },
      },
    },
  },
  {
    sequelize,
    tableName: 'settings',
    modelName: 'Settings',
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ['key'],
        name: 'idx_settings_key',
      },
      {
        fields: ['category'],
        name: 'idx_settings_category',
      },
    ],
  }
);

export default Settings;
