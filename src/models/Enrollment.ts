import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database';
import { EnrollmentAttributes, EnrollmentCreationAttributes } from '../types/models';

/**
 * Modelo Enrollment - Representa la inscripción de un estudiante en un curso
 */
class Enrollment extends Model<EnrollmentAttributes, EnrollmentCreationAttributes> implements EnrollmentAttributes {
  public id!: string;
  public user_id!: string;
  public course_id!: string;
  public progreso!: number;
  public estado!: 'en_progreso' | 'completado' | 'abandonado';
  public enrolled_at!: Date;
  
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Enrollment.init(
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
    course_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'courses',
        key: 'id',
      },
    },
    progreso: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: {
          args: [0],
          msg: 'Progress must be at least 0',
        },
        max: {
          args: [100],
          msg: 'Progress cannot exceed 100',
        },
      },
    },
    estado: {
      type: DataTypes.ENUM('en_progreso', 'completado', 'abandonado'),
      allowNull: false,
      defaultValue: 'en_progreso',
    },
    enrolled_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    tableName: 'enrollments',
    modelName: 'Enrollment',
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ['user_id', 'course_id'],
      },
    ],
  }
);

export default Enrollment;
