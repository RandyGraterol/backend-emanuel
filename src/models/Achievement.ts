import { Model, DataTypes, Optional } from 'sequelize';
import { sequelize } from '../config/database';

/**
 * Atributos del modelo Achievement
 */
interface AchievementAttributes {
  id: string;
  name: string;
  description: string;
  criteriaType: 'completion_count' | 'accuracy' | 'speed' | 'streak';
  criteriaThreshold: number;
  criteriaDifficulty: 'easy' | 'medium' | 'advanced' | null;
  iconUrl: string;
  createdAt?: Date;
  updatedAt?: Date;
}

/**
 * Atributos opcionales para creación
 */
interface AchievementCreationAttributes
  extends Optional<AchievementAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

/**
 * Modelo Achievement
 * Representa los logros que los estudiantes pueden obtener
 */
class Achievement
  extends Model<AchievementAttributes, AchievementCreationAttributes>
  implements AchievementAttributes
{
  public id!: string;
  public name!: string;
  public description!: string;
  public criteriaType!: 'completion_count' | 'accuracy' | 'speed' | 'streak';
  public criteriaThreshold!: number;
  public criteriaDifficulty!: 'easy' | 'medium' | 'advanced' | null;
  public iconUrl!: string;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Achievement.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        notEmpty: true,
        len: [1, 100],
      },
    },
    description: {
      type: DataTypes.STRING(500),
      allowNull: false,
      validate: {
        notEmpty: true,
        len: [1, 500],
      },
    },
    criteriaType: {
      type: DataTypes.ENUM('completion_count', 'accuracy', 'speed', 'streak'),
      allowNull: false,
    },
    criteriaThreshold: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 1,
      },
    },
    criteriaDifficulty: {
      type: DataTypes.ENUM('easy', 'medium', 'advanced'),
      allowNull: true,
    },
    iconUrl: {
      type: DataTypes.STRING(500),
      allowNull: false,
      defaultValue: '/icons/achievement-default.svg',
    },
  },
  {
    sequelize,
    tableName: 'achievements',
    timestamps: true,
  }
);

export default Achievement;
