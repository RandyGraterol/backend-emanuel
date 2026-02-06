import { Achievement, StudentAchievement, ExerciseAttempt, Exercise } from '../models';

/**
 * Interface for exercise result data
 */
export interface ExerciseResult {
  exerciseId: string;
  isCorrect: boolean;
  timeSpentSeconds: number;
  difficulty?: 'easy' | 'medium' | 'advanced';
}

/**
 * AchievementService - Manages achievement evaluation and assignment
 */
export class AchievementService {
  /**
   * Evaluate achievements for a student after completing an exercise
   * Checks all achievement criteria and assigns newly earned achievements
   */
  async evaluateAchievements(
    studentId: string,
    _exerciseResult: ExerciseResult
  ): Promise<Achievement[]> {
    try {
      const newAchievements: Achievement[] = [];

      // Get all achievements
      const allAchievements = await Achievement.findAll();

      // Get student's existing achievements
      const existingAchievements = await StudentAchievement.findAll({
        where: { studentId: studentId },
        attributes: ['achievementId'],
      });

      const existingAchievementIds = new Set(
        existingAchievements.map((sa) => sa.achievementId)
      );

      // Get student's exercise history
      const studentAttempts = await ExerciseAttempt.findAll({
        where: { user_id: studentId },
        include: [
          {
            model: Exercise,
            as: 'exercise',
            attributes: ['difficulty_new'],
          },
        ],
      });

      // Evaluate each achievement
      for (const achievement of allAchievements) {
        // Skip if student already has this achievement
        if (existingAchievementIds.has(achievement.id)) {
          continue;
        }

        let criteriamet = false;

        switch (achievement.criteriaType) {
          case 'completion_count':
            criteriamet = await this.evaluateCompletionCount(
              studentAttempts,
              achievement
            );
            break;

          case 'accuracy':
            criteriamet = await this.evaluateAccuracy(
              studentAttempts,
              achievement
            );
            break;

          case 'speed':
            criteriamet = await this.evaluateSpeed(
              studentAttempts,
              achievement
            );
            break;

          case 'streak':
            criteriamet = await this.evaluateStreak(
              studentId,
              achievement
            );
            break;
        }

        // Assign achievement if criteria met
        if (criteriamet) {
          try {
            await StudentAchievement.create({
              studentId: studentId,
              achievementId: achievement.id,
              earnedAt: new Date(),
            });

            newAchievements.push(achievement);
          } catch (error: any) {
            // Handle duplicate key error silently (achievement already assigned)
            if (error.name !== 'SequelizeUniqueConstraintError') {
              console.error('Error assigning achievement:', error);
            }
          }
        }
      }

      return newAchievements;
    } catch (error) {
      console.error('Error evaluating achievements:', error);
      return [];
    }
  }

  /**
   * Evaluate completion count achievement
   * Checks if student has completed enough exercises
   */
  private async evaluateCompletionCount(
    attempts: any[],
    achievement: Achievement
  ): Promise<boolean> {
    // Filter by difficulty if specified
    let relevantAttempts = attempts;
    if (achievement.criteriaDifficulty) {
      relevantAttempts = attempts.filter(
        (attempt) =>
          attempt.exercise?.difficulty_new === achievement.criteriaDifficulty
      );
    }

    // Count correct attempts
    const correctAttempts = relevantAttempts.filter((a) => a.es_correcto).length;

    return correctAttempts >= achievement.criteriaThreshold;
  }

  /**
   * Evaluate accuracy achievement
   * Checks if student has maintained a certain accuracy percentage
   */
  private async evaluateAccuracy(
    attempts: any[],
    achievement: Achievement
  ): Promise<boolean> {
    // Filter by difficulty if specified
    let relevantAttempts = attempts;
    if (achievement.criteriaDifficulty) {
      relevantAttempts = attempts.filter(
        (attempt) =>
          attempt.exercise?.difficulty_new === achievement.criteriaDifficulty
      );
    }

    if (relevantAttempts.length === 0) {
      return false;
    }

    const correctAttempts = relevantAttempts.filter((a) => a.es_correcto).length;
    const accuracy = (correctAttempts / relevantAttempts.length) * 100;

    return accuracy >= achievement.criteriaThreshold;
  }

  /**
   * Evaluate speed achievement
   * Checks if student has completed exercises within time threshold
   */
  private async evaluateSpeed(
    attempts: any[],
    achievement: Achievement
  ): Promise<boolean> {
    // Filter by difficulty if specified
    let relevantAttempts = attempts;
    if (achievement.criteriaDifficulty) {
      relevantAttempts = attempts.filter(
        (attempt) =>
          attempt.exercise?.difficulty_new === achievement.criteriaDifficulty
      );
    }

    // Filter correct attempts with time data
    const timedAttempts = relevantAttempts.filter(
      (a) => a.es_correcto && a.tiempo_usado !== null && a.tiempo_usado > 0
    );

    if (timedAttempts.length === 0) {
      return false;
    }

    // Check if at least one attempt is under the threshold
    const fastAttempts = timedAttempts.filter(
      (a) => a.tiempo_usado <= achievement.criteriaThreshold
    );

    return fastAttempts.length > 0;
  }

  /**
   * Evaluate streak achievement
   * Checks if student has completed exercises on consecutive days
   */
  private async evaluateStreak(
    studentId: string,
    achievement: Achievement
  ): Promise<boolean> {
    // Get all attempts ordered by date
    const attempts = await ExerciseAttempt.findAll({
      where: {
        user_id: studentId,
        es_correcto: true,
      },
      order: [['attempted_at', 'DESC']],
      attributes: ['attempted_at'],
    });

    if (attempts.length === 0) {
      return false;
    }

    // Calculate streak
    let currentStreak = 1;
    let maxStreak = 1;
    let previousDate = new Date(attempts[0].attempted_at);
    previousDate.setHours(0, 0, 0, 0);

    for (let i = 1; i < attempts.length; i++) {
      const currentDate = new Date(attempts[i].attempted_at);
      currentDate.setHours(0, 0, 0, 0);

      const dayDifference = Math.floor(
        (previousDate.getTime() - currentDate.getTime()) / (1000 * 60 * 60 * 24)
      );

      if (dayDifference === 1) {
        // Consecutive day
        currentStreak++;
        maxStreak = Math.max(maxStreak, currentStreak);
      } else if (dayDifference > 1) {
        // Streak broken
        currentStreak = 1;
      }
      // If dayDifference === 0, same day, don't change streak

      previousDate = currentDate;
    }

    return maxStreak >= achievement.criteriaThreshold;
  }

  /**
   * Get all achievements earned by a student
   */
  async getStudentAchievements(studentId: string): Promise<Achievement[]> {
    try {
      const studentAchievements = await StudentAchievement.findAll({
        where: { studentId: studentId },
        include: [
          {
            model: Achievement,
            as: 'achievement',
          },
        ],
      });

      return studentAchievements.map((sa: any) => sa.achievement);
    } catch (error) {
      console.error('Error getting student achievements:', error);
      return [];
    }
  }

  /**
   * Get all available achievements
   */
  async getAllAchievements(): Promise<Achievement[]> {
    try {
      return await Achievement.findAll({
        order: [['criteria_type', 'ASC'], ['criteria_threshold', 'ASC']],
      });
    } catch (error) {
      console.error('Error getting all achievements:', error);
      return [];
    }
  }
}

// Export singleton instance
export const achievementService = new AchievementService();
