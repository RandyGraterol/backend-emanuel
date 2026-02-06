import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database';
import { LessonContentAttributes, LessonContentCreationAttributes } from '../types/models';

/**
 * Modelo LessonContent - Representa el contenido detallado de una lección
 */
class LessonContent extends Model<LessonContentAttributes, LessonContentCreationAttributes> implements LessonContentAttributes {
  public id!: string;
  public lesson_id!: string;
  public content!: string;
  public order!: number;
  public created_by!: string;
  
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

LessonContent.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    lesson_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'lessons',
        key: 'id',
      },
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        notEmpty: {
          msg: 'Content cannot be empty',
        },
        len: {
          args: [1, 50000],
          msg: 'Content must be between 1 and 50000 characters',
        },
      },
    },
    order: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
      validate: {
        min: {
          args: [1],
          msg: 'Order must be at least 1',
        },
      },
    },
    created_by: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
    },
  },
  {
    sequelize,
    tableName: 'lesson_contents',
    modelName: 'LessonContent',
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ['lesson_id', 'order'],
        name: 'unique_lesson_order',
      },
      {
        fields: ['lesson_id'],
      },
      {
        fields: ['created_by'],
      },
    ],
  }
);

export default LessonContent;
