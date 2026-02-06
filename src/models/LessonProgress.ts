import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database';
import { LessonProgressAttributes, LessonProgressCreationAttributes } from '../types/models';

/**
 * Modelo LessonProgress - Representa el progreso de un estudiante en una lección
 */
class LessonProgress extends Model<LessonProgressAttributes, LessonProgressCreationAttributes> implements LessonProgressAttributes {
  public id!: string;
  public user_id!: string;
  public lesson_id!: string;
  public completado!: boolean;
  public completed_at!: Date | null;
  
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

LessonProgress.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    user_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
    },
    lesson_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'lessons',
        key: 'id',
      },
    },
    completado: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    completed_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'lesson_progress',
    modelName: 'LessonProgress',
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ['user_id', 'lesson_id'],
      },
    ],
  }
);

export default LessonProgress;
