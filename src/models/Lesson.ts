import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database';
import { LessonAttributes, LessonCreationAttributes } from '../types/models';

/**
 * Modelo Lesson - Representa una lección dentro de una unidad
 */
class Lesson extends Model<LessonAttributes, LessonCreationAttributes> implements LessonAttributes {
  public id!: string;
  public titulo!: string;
  public tipo!: string;
  public contenido!: string;
  public duracion!: string;
  public orden!: number;
  public unit_id!: string;
  
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Lesson.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    titulo: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: {
          msg: 'Title cannot be empty',
        },
      },
    },
    tipo: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'teoria',
    },
    contenido: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    duracion: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: '15',
    },
    orden: {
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
    unit_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'units',
        key: 'id',
      },
    },
  },
  {
    sequelize,
    tableName: 'lessons',
    modelName: 'Lesson',
    timestamps: true,
    indexes: [
      {
        fields: ['unit_id', 'orden'],
      },
    ],
  }
);

export default Lesson;
