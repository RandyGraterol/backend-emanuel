import { Model, DataTypes, Optional } from 'sequelize';
import { sequelize } from '../config/database';

/**
 * Atributos del modelo StudentAchievement
 */
interface StudentAchievementAttributes {
  id: string;
  studentId: string;
  achievementId: string;
  earnedAt: Date;
}

/**
 * Atributos opcionales para creación
 */
interface StudentAchievementCreationAttributes
  extends Optional<StudentAchievementAttributes, 'id' | 'earnedAt'> {}

/**
 * Modelo StudentAchievement
 * Representa los logros obtenidos por los estudiantes
 */
class StudentAchievement
  extends Model<StudentAchievementAttributes, StudentAchievementCreationAttributes>
  implements StudentAchievementAttributes
{
  public id!: string;
  public studentId!: string;
  public achievementId!: string;
  public earnedAt!: Date;
}

StudentAchievement.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    studentId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'student_id',
    },
    achievementId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'achievement_id',
    },
    earnedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      field: 'earned_at',
    },
  },
  {
    sequelize,
    tableName: 'student_achievements',
    timestamps: false,
    indexes: [
      {
        unique: true,
        fields: ['student_id', 'achievement_id'],
        name: 'unique_student_achievement',
      },
    ],
  }
);

export default StudentAchievement;
