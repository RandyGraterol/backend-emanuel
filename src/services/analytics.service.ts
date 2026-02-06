import { Op } from 'sequelize';
import { User, Course, Enrollment, ExerciseAttempt, Exercise, StudentAchievement } from '../models';

/**
 * Interfaces for Analytics Service
 */
export interface ChartData {
  type: 'bar' | 'line' | 'pie';
  title: string;
  data: Array<{ label: string; value: number }>;
}

export interface SummaryMetrics {
  totalUsers?: number;
  totalCourses?: number;
  totalExercises?: number;
  activeStudents?: number;
  averageProgress?: number;
  completionRate?: number;
}

export interface DashboardStats {
  charts: ChartData[];
  summary: SummaryMetrics;
}

/**
 * AnalyticsService - Generates statistics and visualizations for dashboards
 */
export class AnalyticsService {
  /**
   * Get admin dashboard statistics
   * Includes user registrations, enrollments, and completion rates
   */
  async getAdminStats(): Promise<DashboardStats> {
    try {
      // Get user registrations over the last 7 days
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      const userRegistrations = await User.findAll({
        where: {
          createdAt: {
            [Op.gte]: sevenDaysAgo,
          },
        },
        attributes: ['createdAt', 'role'],
        raw: true,
      });

      // Group by day
      const registrationsByDay: { [key: string]: number } = {};
      userRegistrations.forEach((user: any) => {
        const date = new Date(user.createdAt).toLocaleDateString();
        registrationsByDay[date] = (registrationsByDay[date] || 0) + 1;
      });

      const registrationsChart: ChartData = {
        type: 'line',
        title: 'Registros de Usuarios (Últimos 7 días)',
        data: Object.entries(registrationsByDay).map(([label, value]) => ({
          label,
          value,
        })),
      };

      // Get enrollments by course
      const enrollments = await Enrollment.findAll({
        include: [
          {
            model: Course,
            as: 'course',
            attributes: ['titulo'],
          },
        ],
        attributes: ['course_id'],
        raw: true,
      });

      const enrollmentsByCourse: { [key: string]: number } = {};
      enrollments.forEach((enrollment: any) => {
        const courseTitle = enrollment['course.titulo'] || 'Sin título';
        enrollmentsByCourse[courseTitle] = (enrollmentsByCourse[courseTitle] || 0) + 1;
      });

      const enrollmentsChart: ChartData = {
        type: 'bar',
        title: 'Inscripciones por Curso',
        data: Object.entries(enrollmentsByCourse)
          .slice(0, 10)
          .map(([label, value]) => ({
            label,
            value,
          })),
      };

      // Get exercise completion rates
      const totalAttempts = await ExerciseAttempt.count();
      const correctAttempts = await ExerciseAttempt.count({
        where: { es_correcto: true },
      });

      const completionRate = totalAttempts > 0 ? (correctAttempts / totalAttempts) * 100 : 0;

      const completionChart: ChartData = {
        type: 'pie',
        title: 'Tasa de Éxito en Ejercicios',
        data: [
          { label: 'Correctos', value: correctAttempts },
          { label: 'Incorrectos', value: totalAttempts - correctAttempts },
        ],
      };

      // Get summary metrics
      const totalUsers = await User.count();
      const totalCourses = await Course.count();
      const totalExercises = await Exercise.count();

      const summary: SummaryMetrics = {
        totalUsers,
        totalCourses,
        totalExercises,
        completionRate: Math.round(completionRate),
      };

      return {
        charts: [registrationsChart, enrollmentsChart, completionChart],
        summary,
      };
    } catch (error) {
      console.error('Error getting admin stats:', error);
      return {
        charts: [],
        summary: {},
      };
    }
  }

  /**
   * Get teacher dashboard statistics
   * Includes student progress, engagement, and performance in teacher's courses
   */
  async getTeacherStats(teacherId: string): Promise<DashboardStats> {
    try {
      // Get teacher's courses
      const teacherCourses = await Course.findAll({
        where: { profesor_id: teacherId },
        attributes: ['id', 'titulo'],
      });

      const courseIds = teacherCourses.map((c) => c.id);

      if (courseIds.length === 0) {
        return {
          charts: [],
          summary: { totalCourses: 0, activeStudents: 0 },
        };
      }

      // Get enrollments in teacher's courses
      const enrollments = await Enrollment.findAll({
        where: { course_id: courseIds },
        include: [
          {
            model: Course,
            as: 'course',
            attributes: ['titulo'],
          },
        ],
      });

      // Student progress by course
      const progressByCourse: { [key: string]: number[] } = {};
      enrollments.forEach((enrollment: any) => {
        const courseTitle = enrollment.course?.titulo || 'Sin título';
        if (!progressByCourse[courseTitle]) {
          progressByCourse[courseTitle] = [];
        }
        progressByCourse[courseTitle].push(enrollment.progreso || 0);
      });

      const avgProgressByCourse = Object.entries(progressByCourse).map(([label, progresses]) => ({
        label,
        value: Math.round(progresses.reduce((a, b) => a + b, 0) / progresses.length),
      }));

      const progressChart: ChartData = {
        type: 'bar',
        title: 'Progreso Promedio por Curso',
        data: avgProgressByCourse,
      };

      // Course engagement (number of students per course)
      const engagementByCourse: { [key: string]: number } = {};
      enrollments.forEach((enrollment: any) => {
        const courseTitle = enrollment.course?.titulo || 'Sin título';
        engagementByCourse[courseTitle] = (engagementByCourse[courseTitle] || 0) + 1;
      });

      const engagementChart: ChartData = {
        type: 'pie',
        title: 'Estudiantes por Curso',
        data: Object.entries(engagementByCourse).map(([label, value]) => ({
          label,
          value,
        })),
      };

      // Get unique active students
      const activeStudents = new Set(enrollments.map((e: any) => e.user_id)).size;
      const averageProgress =
        enrollments.length > 0
          ? Math.round(
              enrollments.reduce((sum: number, e: any) => sum + (e.progreso || 0), 0) /
                enrollments.length
            )
          : 0;

      const summary: SummaryMetrics = {
        totalCourses: teacherCourses.length,
        activeStudents,
        averageProgress,
      };

      return {
        charts: [progressChart, engagementChart],
        summary,
      };
    } catch (error) {
      console.error('Error getting teacher stats:', error);
      return {
        charts: [],
        summary: {},
      };
    }
  }

  /**
   * Get student dashboard statistics
   * Includes personal progress, completed exercises, and earned achievements
   */
  async getStudentStats(studentId: string): Promise<DashboardStats> {
    try {
      // Get student's enrollments
      const enrollments = await Enrollment.findAll({
        where: { user_id: studentId },
        include: [
          {
            model: Course,
            as: 'course',
            attributes: ['titulo'],
          },
        ],
      });

      // Progress by course
      const progressByCourse = enrollments.map((enrollment: any) => ({
        label: enrollment.course?.titulo || 'Sin título',
        value: enrollment.progreso || 0,
      }));

      const progressChart: ChartData = {
        type: 'bar',
        title: 'Mi Progreso por Curso',
        data: progressByCourse,
      };

      // Get exercise attempts by difficulty
      const attempts = await ExerciseAttempt.findAll({
        where: { user_id: studentId },
        include: [
          {
            model: Exercise,
            as: 'exercise',
            attributes: ['difficulty_new'],
          },
        ],
      });

      const attemptsByDifficulty: { [key: string]: number } = {
        easy: 0,
        medium: 0,
        advanced: 0,
      };

      attempts.forEach((attempt: any) => {
        const difficulty = attempt.exercise?.difficulty_new || 'medium';
        attemptsByDifficulty[difficulty] = (attemptsByDifficulty[difficulty] || 0) + 1;
      });

      const exercisesChart: ChartData = {
        type: 'pie',
        title: 'Ejercicios Completados por Dificultad',
        data: Object.entries(attemptsByDifficulty)
          .filter(([_, value]) => value > 0)
          .map(([label, value]) => ({
            label: label === 'easy' ? 'Fácil' : label === 'medium' ? 'Medio' : 'Avanzado',
            value,
          })),
      };

      // Get earned achievements
      const achievements = await StudentAchievement.count({
        where: { studentId: studentId },
      });

      const achievementsChart: ChartData = {
        type: 'bar',
        title: 'Logros Obtenidos',
        data: [{ label: 'Logros', value: achievements }],
      };

      // Calculate summary metrics
      const totalExercises = attempts.length;
      const correctExercises = attempts.filter((a: any) => a.es_correcto).length;
      const completionRate =
        totalExercises > 0 ? Math.round((correctExercises / totalExercises) * 100) : 0;

      const summary: SummaryMetrics = {
        totalExercises,
        completionRate,
        averageProgress:
          enrollments.length > 0
            ? Math.round(
                enrollments.reduce((sum: number, e: any) => sum + (e.progreso || 0), 0) /
                  enrollments.length
              )
            : 0,
      };

      return {
        charts: [progressChart, exercisesChart, achievementsChart],
        summary,
      };
    } catch (error) {
      console.error('Error getting student stats:', error);
      return {
        charts: [],
        summary: {},
      };
    }
  }
}

// Export singleton instance
export const analyticsService = new AnalyticsService();
