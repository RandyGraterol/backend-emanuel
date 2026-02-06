import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database';
import { CourseAttributes, CourseCreationAttributes } from '../types/models';

/**
 * Modelo Course - Representa un curso educativo
 */
class Course extends Model<CourseAttributes, CourseCreationAttributes> implements CourseAttributes {
  public id!: string;
  public titulo!: string;
  public descripcion!: string;
  public imagen_url!: string | null;
  public nivel!: 'basico' | 'intermedio' | 'avanzado';
  public tipo_contenido!: 'video' | 'texto';
  public video_url!: string | null;
  public profesor_id!: string;
  
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Course.init(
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
    descripcion: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        notEmpty: {
          msg: 'Description cannot be empty',
        },
      },
    },
    imagen_url: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    nivel: {
      type: DataTypes.ENUM('basico', 'intermedio', 'avanzado'),
      allowNull: false,
      defaultValue: 'basico',
    },
    tipo_contenido: {
      type: DataTypes.ENUM('video', 'texto'),
      allowNull: false,
      defaultValue: 'texto',
    },
    video_url: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    profesor_id: {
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
    tableName: 'courses',
    modelName: 'Course',
    timestamps: true,
    indexes: [
      {
        fields: ['profesor_id'],
      },
      {
        fields: ['nivel'],
      },
    ],
  }
);

export default Course;
