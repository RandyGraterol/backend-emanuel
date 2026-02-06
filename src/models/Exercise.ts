import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database';
import { ExerciseAttributes, ExerciseCreationAttributes } from '../types/models';

/**
 * Modelo Exercise - Representa un ejercicio matemático
 */
class Exercise extends Model<ExerciseAttributes, ExerciseCreationAttributes> implements ExerciseAttributes {
  public id!: string;
  public title!: string;
  public description!: string;
  public type!: 'multiple_choice' | 'true_false' | 'fill_blank' | 'numeric' | 'equation' | 'graph';
  public topic!: 'aritmetica' | 'geometria' | 'fracciones' | 'medidas' | 'numeracion' | 'problemas' | 
                        'funciones' | 'trigonometria' | 'geometria_analitica' | 'logaritmos' | 'matrices' | 
                        'vectores' | 'limites' | 'derivadas';
  public difficulty!: 'basico' | 'facil' | 'intermedio' | 'medio' | 'avanzado' | 'dificil';
  public difficulty_new?: 'easy' | 'medium' | 'advanced';
  public instructionText?: string;
  public answerType?: 'numeric' | 'alphanumeric' | 'multiple-choice';
  public question!: string;
  public options!: any;
  public correctAnswer!: string;
  public explanation!: string;
  public points!: number;
  public timeLimit!: number | null;
  public hints!: any | null;
  public createdBy!: string;
  
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Exercise.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: {
          msg: 'Title cannot be empty',
        },
      },
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    type: {
      type: DataTypes.ENUM('multiple_choice', 'true_false', 'fill_blank', 'numeric', 'equation', 'graph'),
      allowNull: false,
    },
    topic: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    difficulty: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    difficulty_new: {
      type: DataTypes.ENUM('easy', 'medium', 'advanced'),
      allowNull: true,
      validate: {
        isIn: {
          args: [['easy', 'medium', 'advanced']],
          msg: 'Difficulty must be one of: easy, medium, advanced',
        },
      },
    },
    instructionText: {
      type: DataTypes.STRING(500),
      allowNull: true,
      validate: {
        len: {
          args: [0, 500],
          msg: 'Instruction text must not exceed 500 characters',
        },
      },
    },
    answerType: {
      type: DataTypes.ENUM('numeric', 'alphanumeric', 'multiple-choice'),
      allowNull: true,
      validate: {
        isIn: {
          args: [['numeric', 'alphanumeric', 'multiple-choice']],
          msg: 'Answer type must be one of: numeric, alphanumeric, multiple-choice',
        },
      },
    },
    question: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    options: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    correctAnswer: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    explanation: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    points: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
    },
    timeLimit: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    hints: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    createdBy: {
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
    tableName: 'exercises',
    modelName: 'Exercise',
    timestamps: true,
    indexes: [
      {
        fields: ['topic'],
      },
      {
        fields: ['difficulty'],
      },
      {
        fields: ['type'],
      },
      {
        fields: ['createdBy'],
      },
    ],
  }
);

export default Exercise;
