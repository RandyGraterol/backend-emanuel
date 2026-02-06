import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database';
import { ExerciseAttemptAttributes, ExerciseAttemptCreationAttributes } from '../types/models';

/**
 * Modelo ExerciseAttempt - Representa un intento de resolver un ejercicio
 */
class ExerciseAttempt extends Model<ExerciseAttemptAttributes, ExerciseAttemptCreationAttributes> implements ExerciseAttemptAttributes {
  public id!: string;
  public user_id!: string;
  public exercise_id!: string;
  public respuesta!: string;
  public es_correcto!: boolean;
  public puntos_obtenidos!: number;
  public tiempo_usado!: number | null;
  public attempted_at!: Date;
  
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

ExerciseAttempt.init(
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
    exercise_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'exercises',
        key: 'id',
      },
    },
    respuesta: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    es_correcto: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
    },
    puntos_obtenidos: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    tiempo_usado: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    attempted_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    tableName: 'exercise_attempts',
    modelName: 'ExerciseAttempt',
    timestamps: true,
    indexes: [
      {
        fields: ['user_id'],
      },
      {
        fields: ['exercise_id'],
      },
    ],
  }
);

export default ExerciseAttempt;
