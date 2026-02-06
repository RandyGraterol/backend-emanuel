import { Op } from 'sequelize';
import { User, Course, Enrollment, ExerciseAttempt, Exercise } from '../models';

/**
 * Activity types for the admin dashboard
 */
export type ActivityType = 'user_registration' | 'course_enrollment' | 'exercise_completion';

export interface Activity {
  id: string;
  type: ActivityType;
  description: string;
  timestamp: Date;
  user?: {
    id: string;
    name: string;
    email: string;
  };
  metadata?: {
    courseName?: string;
    exerciseName?: string;
    isCorrect?: boolean;
  };
}

/**
 * ActivityService - Manages recent activity queries for admin dashboard
 */
export class ActivityService {
  /**
   * Get recent activities from the database
   * Combines user registrations, enrollments, and exercise completions
   * Returns the 10 most recent activities
   */
  async getRecentActivities(): Promise<Activity[]> {
    try {
      const activities: Activity[] = [];

      // Get recent user registrations (last 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const recentUsers = await User.findAll({
        where: {
          createdAt: {
            [Op.gte]: thirtyDaysAgo,
          },
        },
        attributes: ['id', 'name', 'email', 'role', 'createdAt'],
        order: [['createdAt', 'DESC']],
        limit: 10,
      });

      recentUsers.forEach((user) => {
        activities.push({
          id: `user-${user.id}`,
          type: 'user_registration',
          description: `Nuevo usuario registrado: ${user.name} (${user.role})`,
          timestamp: user.createdAt!,
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
          },
        });
      });

      // Get recent course enrollments
      const recentEnrollments = await Enrollment.findAll({
        where: {
          enrolled_at: {
            [Op.gte]: thirtyDaysAgo,
          },
        },
        include: [
          {
            model: User,
            as: 'user',
            attributes: ['id', 'name', 'email'],
          },
          {
            model: Course,
            as: 'course',
            attributes: ['id', 'titulo'],
          },
        ],
        order: [['enrolled_at', 'DESC']],
        limit: 10,
      });

      recentEnrollments.forEach((enrollment: any) => {
        activities.push({
          id: `enrollment-${enrollment.id}`,
          type: 'course_enrollment',
          description: `${enrollment.user?.name || 'Usuario'} se inscribió en ${
            enrollment.course?.titulo || 'un curso'
          }`,
          timestamp: enrollment.enrolled_at,
          user: enrollment.user
            ? {
                id: enrollment.user.id,
                name: enrollment.user.name,
                email: enrollment.user.email,
              }
            : undefined,
          metadata: {
            courseName: enrollment.course?.titulo,
          },
        });
      });

      // Get recent exercise completions
      const recentAttempts = await ExerciseAttempt.findAll({
        where: {
          attempted_at: {
            [Op.gte]: thirtyDaysAgo,
          },
        },
        include: [
          {
            model: User,
            as: 'user',
            attributes: ['id', 'name', 'email'],
          },
          {
            model: Exercise,
            as: 'exercise',
            attributes: ['id', 'title'],
          },
        ],
        order: [['attempted_at', 'DESC']],
        limit: 10,
      });

      recentAttempts.forEach((attempt: any) => {
        const status = attempt.es_correcto ? 'completó correctamente' : 'intentó';
        activities.push({
          id: `attempt-${attempt.id}`,
          type: 'exercise_completion',
          description: `${attempt.user?.name || 'Usuario'} ${status} el ejercicio "${
            attempt.exercise?.title || 'Sin título'
          }"`,
          timestamp: attempt.attempted_at,
          user: attempt.user
            ? {
                id: attempt.user.id,
                name: attempt.user.name,
                email: attempt.user.email,
              }
            : undefined,
          metadata: {
            exerciseName: attempt.exercise?.title,
            isCorrect: attempt.es_correcto,
          },
        });
      });

      // Sort all activities by timestamp (most recent first)
      activities.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

      // Return only the 10 most recent
      return activities.slice(0, 10);
    } catch (error) {
      console.error('Error getting recent activities:', error);
      return [];
    }
  }
}

// Export singleton instance
export const activityService = new ActivityService();
