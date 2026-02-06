/**
 * Reports Service
 * Provides statistical reports and analytics for the admin dashboard
 * 
 * **Validates: Requirements 1.1-1.5, 2.1-2.6, 3.1-3.6, 4.1-4.5**
 */

import { Op } from 'sequelize';
import { sequelize } from '../config/database';
import { User, Enrollment, ExerciseAttempt, Course, Exercise } from '../models';

/**
 * Interface for weekly registration data
 */
export interface WeeklyRegistration {
  week: string;
  count: number;
}

/**
 * Interface for overview statistics
 */
export interface OverviewStats {
  activeUsersLast7Days: number;
  exercisesCompletedLastMonth: number;
  averageCourseCompletionRate: number;
  newRegistrationsPerWeek: WeeklyRegistration[];
  totalUsers: number;
  totalCourses: number;
  totalExercises: number;
}

/**
 * Interface for student report filters
 */
export interface StudentReportFilters {
  courseId?: string;
  sortBy?: 'name' | 'progress' | 'grade' | 'exercises' | 'studyTime';
  order?: 'ASC' | 'DESC';
}

/**
 * Interface for student report data
 */
export interface StudentReport {
  id: string;
  name: string;
  email: string;
  overallProgress: number;
  averageGrade: number;
  exercisesCompleted: number;
  averageStudyTime: number;
  coursesEnrolled: number;
  lastActivity: Date | null;
}

/**
 * Interface for course report data
 */
export interface CourseReport {
  id: string;
  title: string;
  nivel: string;
  enrollmentCount: number;
  completionRate: number;
  averageGrade: number;
  activeStudents: number;
  progressDistribution: {
    '0-25': number;
    '26-50': number;
    '51-75': number;
    '76-100': number;
  };
}

/**
 * Interface for progress distribution
 */
export interface ProgressDistribution {
  '0-25': number;
  '26-50': number;
  '51-75': number;
  '76-100': number;
}

/**
 * Interface for exercise report data
 */
export interface ExerciseReport {
  id: string;
  title: string;
  topic: string;
  difficulty: string;
  attemptCount: number;
  successRate: number;
  averageTime: number;
  uniqueUsers: number;
}

export class ReportsService {
  /**
   * Get the number of active users in the last 7 days
   * Active users are those who have attempted exercises or updated their progress
   * 
   * **Validates: Requirements 1.1**
   * **Property 1: Active Users Calculation Accuracy**
   * 
   * @returns Number of active users
   */
  async getActiveUsersLast7Days(): Promise<number> {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    // Get unique users who attempted exercises in the last 7 days
    const activeUsers = await ExerciseAttempt.findAll({
      where: {
        attempted_at: {
          [Op.gte]: sevenDaysAgo,
        },
      },
      attributes: [[sequelize.fn('DISTINCT', sequelize.col('user_id')), 'user_id']],
      raw: true,
    });

    return activeUsers.length;
  }

  /**
   * Get the number of exercises completed in the last month
   * Completed exercises are those with es_correcto = true
   * 
   * **Validates: Requirements 1.2**
   * **Property 2: Exercise Completion Count Accuracy**
   * 
   * @returns Number of completed exercises
   */
  async getExercisesCompletedLastMonth(): Promise<number> {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const count = await ExerciseAttempt.count({
      where: {
        es_correcto: true,
        attempted_at: {
          [Op.gte]: thirtyDaysAgo,
        },
      },
    });

    return count;
  }

  /**
   * Calculate the average course completion rate across all courses
   * Completion rate = (completed enrollments / total enrollments) * 100
   * 
   * **Validates: Requirements 1.3**
   * **Property 3: Course Completion Rate Calculation**
   * 
   * @returns Average completion rate as a percentage (0-100)
   */
  async getAverageCourseCompletionRate(): Promise<number> {
    const totalEnrollments = await Enrollment.count();

    if (totalEnrollments === 0) {
      return 0;
    }

    const completedEnrollments = await Enrollment.count({
      where: {
        estado: 'completado',
      },
    });

    const completionRate = (completedEnrollments / totalEnrollments) * 100;
    return Math.round(completionRate * 100) / 100; // Round to 2 decimal places
  }

  /**
   * Get new user registrations grouped by week for the last 12 weeks
   * 
   * **Validates: Requirements 1.4**
   * 
   * @returns Array of weekly registration counts
   */
  async getNewRegistrationsPerWeek(): Promise<WeeklyRegistration[]> {
    const twelveWeeksAgo = new Date();
    twelveWeeksAgo.setDate(twelveWeeksAgo.getDate() - 84); // 12 weeks = 84 days

    // Get all users created in the last 12 weeks
    const users = await User.findAll({
      where: {
        createdAt: {
          [Op.gte]: twelveWeeksAgo,
        },
      },
      attributes: ['createdAt'],
      order: [['createdAt', 'ASC']],
      raw: true,
    });

    // Group by week
    const weeklyData = new Map<string, number>();

    for (const user of users) {
      const date = new Date(user.createdAt);
      const weekStart = this.getWeekStart(date);
      const weekKey = this.formatWeekKey(weekStart);

      weeklyData.set(weekKey, (weeklyData.get(weekKey) || 0) + 1);
    }

    // Convert to array and fill missing weeks with 0
    const result: WeeklyRegistration[] = [];
    const currentDate = new Date(twelveWeeksAgo);

    for (let i = 0; i < 12; i++) {
      const weekStart = this.getWeekStart(currentDate);
      const weekKey = this.formatWeekKey(weekStart);

      result.push({
        week: weekKey,
        count: weeklyData.get(weekKey) || 0,
      });

      // Move to next week
      currentDate.setDate(currentDate.getDate() + 7);
    }

    return result;
  }

  /**
   * Get complete overview statistics for the dashboard
   * 
   * **Validates: Requirements 1.1-1.5**
   * 
   * @returns Overview statistics object
   */
  async getOverviewStats(): Promise<OverviewStats> {
    // Execute all queries in parallel for better performance
    const [
      activeUsersLast7Days,
      exercisesCompletedLastMonth,
      averageCourseCompletionRate,
      newRegistrationsPerWeek,
      totalUsers,
      totalCourses,
      totalExercises,
    ] = await Promise.all([
      this.getActiveUsersLast7Days(),
      this.getExercisesCompletedLastMonth(),
      this.getAverageCourseCompletionRate(),
      this.getNewRegistrationsPerWeek(),
      User.count(),
      Course.count(),
      Exercise.count(),
    ]);

    return {
      activeUsersLast7Days,
      exercisesCompletedLastMonth,
      averageCourseCompletionRate,
      newRegistrationsPerWeek,
      totalUsers,
      totalCourses,
      totalExercises,
    };
  }

  /**
   * Helper: Get the start of the week (Monday) for a given date
   * 
   * @param date Date to get week start for
   * @returns Date object representing the start of the week
   */
  private getWeekStart(date: Date): Date {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Adjust when day is Sunday
    return new Date(d.setDate(diff));
  }

  /**
   * Helper: Format a date as a week key (YYYY-MM-DD format for Monday of that week)
   * 
   * @param date Date to format
   * @returns Formatted week key string
   */
  private formatWeekKey(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  // ============================================================================
  // STUDENT REPORTS
  // ============================================================================

  /**
   * Get detailed reports for all students with optional filtering and sorting
   * 
   * **Validates: Requirements 2.1-2.6**
   * **Property 4: Student Progress Aggregation**
   * **Property 5: Student Average Grade Calculation**
   * **Property 6: Course Filter Correctness**
   * **Property 7: Report Sorting Correctness**
   * 
   * @param filters Optional filters for course and sorting
   * @returns Array of student reports
   */
  async getStudentReports(filters: StudentReportFilters = {}): Promise<StudentReport[]> {
    // Get all students (role = 'estudiante')
    let students = await User.findAll({
      where: {
        role: 'estudiante',
      },
      attributes: ['id', 'name', 'email'],
      raw: true,
    });

    // If courseId filter is provided and not "all", filter students enrolled in that course
    if (filters.courseId && filters.courseId !== 'all') {
      const enrolledStudentIds = await Enrollment.findAll({
        where: {
          course_id: filters.courseId,
        },
        attributes: ['user_id'],
        raw: true,
      });

      const enrolledIds = new Set(enrolledStudentIds.map((e: any) => e.user_id));
      students = students.filter((s: any) => enrolledIds.has(s.id));
    }

    // Calculate metrics for each student
    const reports: StudentReport[] = await Promise.all(
      students.map(async (student: any) => {
        const [progress, grade, exercisesCompleted, studyTime, coursesEnrolled, lastActivity] =
          await Promise.all([
            this.calculateStudentProgress(student.id),
            this.calculateStudentAverageGrade(student.id),
            this.calculateStudentExercisesCompleted(student.id),
            this.calculateStudentStudyTime(student.id),
            this.calculateStudentCoursesEnrolled(student.id),
            this.getStudentLastActivity(student.id),
          ]);

        return {
          id: student.id,
          name: student.name,
          email: student.email,
          overallProgress: progress,
          averageGrade: grade,
          exercisesCompleted,
          averageStudyTime: studyTime,
          coursesEnrolled,
          lastActivity,
        };
      })
    );

    // Apply sorting
    if (filters.sortBy) {
      const order = filters.order || 'ASC';
      reports.sort((a, b) => {
        let aValue: any;
        let bValue: any;

        switch (filters.sortBy) {
          case 'name':
            aValue = a.name.toLowerCase();
            bValue = b.name.toLowerCase();
            break;
          case 'progress':
            aValue = a.overallProgress;
            bValue = b.overallProgress;
            break;
          case 'grade':
            aValue = a.averageGrade;
            bValue = b.averageGrade;
            break;
          case 'exercises':
            aValue = a.exercisesCompleted;
            bValue = b.exercisesCompleted;
            break;
          case 'studyTime':
            aValue = a.averageStudyTime;
            bValue = b.averageStudyTime;
            break;
          default:
            return 0;
        }

        if (aValue < bValue) return order === 'ASC' ? -1 : 1;
        if (aValue > bValue) return order === 'ASC' ? 1 : -1;
        return 0;
      });
    }

    return reports;
  }

  /**
   * Calculate overall progress for a student across all enrolled courses
   * Progress is the average of all course progress values
   * 
   * **Validates: Requirements 2.1**
   * **Property 4: Student Progress Aggregation**
   * 
   * @param userId Student user ID
   * @returns Overall progress percentage (0-100)
   */
  async calculateStudentProgress(userId: string): Promise<number> {
    const enrollments = await Enrollment.findAll({
      where: {
        user_id: userId,
      },
      attributes: ['progreso'],
      raw: true,
    });

    if (enrollments.length === 0) {
      return 0;
    }

    const totalProgress = enrollments.reduce((sum: number, e: any) => sum + e.progreso, 0);
    const averageProgress = totalProgress / enrollments.length;

    return Math.round(averageProgress * 100) / 100; // Round to 2 decimal places
  }

  /**
   * Calculate average grade for a student based on exercise attempts
   * Grade = (total points obtained / total possible points) * 100
   * 
   * **Validates: Requirements 2.2**
   * **Property 5: Student Average Grade Calculation**
   * 
   * @param userId Student user ID
   * @returns Average grade percentage (0-100)
   */
  async calculateStudentAverageGrade(userId: string): Promise<number> {
    // Get all exercise attempts for the student
    const attempts = await ExerciseAttempt.findAll({
      where: {
        user_id: userId,
      },
      include: [
        {
          model: Exercise,
          as: 'exercise',
          attributes: ['points'],
        },
      ],
      raw: true,
      nest: true,
    });

    if (attempts.length === 0) {
      return 0;
    }

    let totalPointsObtained = 0;
    let totalPossiblePoints = 0;

    for (const attempt of attempts as any[]) {
      totalPointsObtained += attempt.puntos_obtenidos || 0;
      totalPossiblePoints += attempt.exercise?.points || 0;
    }

    if (totalPossiblePoints === 0) {
      return 0;
    }

    const grade = (totalPointsObtained / totalPossiblePoints) * 100;
    return Math.round(grade * 100) / 100; // Round to 2 decimal places
  }

  /**
   * Calculate total number of exercises completed by a student
   * Completed = es_correcto = true
   * 
   * **Validates: Requirements 2.3**
   * 
   * @param userId Student user ID
   * @returns Number of completed exercises
   */
  async calculateStudentExercisesCompleted(userId: string): Promise<number> {
    const count = await ExerciseAttempt.count({
      where: {
        user_id: userId,
        es_correcto: true,
      },
    });

    return count;
  }

  /**
   * Calculate average study time for a student
   * Study time is estimated based on exercise attempts and lesson progress
   * For now, we estimate 2 minutes per exercise attempt
   * 
   * **Validates: Requirements 2.4**
   * 
   * @param userId Student user ID
   * @returns Average study time in minutes
   */
  async calculateStudentStudyTime(userId: string): Promise<number> {
    const attemptCount = await ExerciseAttempt.count({
      where: {
        user_id: userId,
      },
    });

    // Estimate: 2 minutes per exercise attempt
    const estimatedMinutes = attemptCount * 2;

    return estimatedMinutes;
  }

  /**
   * Calculate number of courses a student is enrolled in
   * 
   * @param userId Student user ID
   * @returns Number of enrolled courses
   */
  private async calculateStudentCoursesEnrolled(userId: string): Promise<number> {
    const count = await Enrollment.count({
      where: {
        user_id: userId,
      },
    });

    return count;
  }

  /**
   * Get the last activity date for a student
   * Last activity is the most recent exercise attempt
   * 
   * @param userId Student user ID
   * @returns Last activity date or null
   */
  private async getStudentLastActivity(userId: string): Promise<Date | null> {
    const lastAttempt = await ExerciseAttempt.findOne({
      where: {
        user_id: userId,
      },
      order: [['attempted_at', 'DESC']],
      attributes: ['attempted_at'],
      raw: true,
    });

    return lastAttempt ? new Date((lastAttempt as any).attempted_at) : null;
  }

  // ============================================================================
  // COURSE REPORTS
  // ============================================================================

  /**
   * Get detailed reports for all courses
   * 
   * **Validates: Requirements 3.1-3.6**
   * 
   * @returns Array of course reports
   */
  async getCourseReports(): Promise<CourseReport[]> {
    const courses = await Course.findAll({
      attributes: ['id', 'titulo', 'nivel'],
      raw: true,
    });

    const reports: CourseReport[] = await Promise.all(
      courses.map(async (course: any) => {
        const [enrollmentCount, completionRate, averageGrade, activeStudents, progressDistribution] =
          await Promise.all([
            this.getCourseEnrollmentCount(course.id),
            this.calculateCourseCompletionRate(course.id),
            this.calculateCourseAverageGrade(course.id),
            this.getActiveStudentsByCourse(course.id),
            this.getCourseProgressDistribution(course.id),
          ]);

        return {
          id: course.id,
          title: course.titulo,
          nivel: course.nivel,
          enrollmentCount,
          completionRate,
          averageGrade,
          activeStudents,
          progressDistribution,
        };
      })
    );

    return reports;
  }

  /**
   * Get enrollment count for a course
   * 
   * @param courseId Course ID
   * @returns Number of enrollments
   */
  private async getCourseEnrollmentCount(courseId: string): Promise<number> {
    const count = await Enrollment.count({
      where: {
        course_id: courseId,
      },
    });

    return count;
  }

  /**
   * Calculate completion rate for a specific course
   * Completion rate = (completed enrollments / total enrollments) * 100
   * 
   * **Validates: Requirements 3.2**
   * 
   * @param courseId Course ID
   * @returns Completion rate as a percentage (0-100)
   */
  async calculateCourseCompletionRate(courseId: string): Promise<number> {
    const totalEnrollments = await Enrollment.count({
      where: {
        course_id: courseId,
      },
    });

    if (totalEnrollments === 0) {
      return 0;
    }

    const completedEnrollments = await Enrollment.count({
      where: {
        course_id: courseId,
        estado: 'completado',
      },
    });

    const completionRate = (completedEnrollments / totalEnrollments) * 100;
    return Math.round(completionRate * 100) / 100;
  }

  /**
   * Calculate average grade for a specific course
   * Based on all exercise attempts by students enrolled in the course
   * 
   * **Validates: Requirements 3.3**
   * 
   * @param courseId Course ID
   * @returns Average grade as a percentage (0-100)
   */
  async calculateCourseAverageGrade(courseId: string): Promise<number> {
    // Get all students enrolled in the course
    const enrollments = await Enrollment.findAll({
      where: {
        course_id: courseId,
      },
      attributes: ['user_id'],
      raw: true,
    });

    if (enrollments.length === 0) {
      return 0;
    }

    const studentIds = enrollments.map((e: any) => e.user_id);

    // Get all exercise attempts by these students
    const attempts = await ExerciseAttempt.findAll({
      where: {
        user_id: {
          [Op.in]: studentIds,
        },
      },
      include: [
        {
          model: Exercise,
          as: 'exercise',
          attributes: ['points'],
        },
      ],
      raw: true,
      nest: true,
    });

    if (attempts.length === 0) {
      return 0;
    }

    let totalPointsObtained = 0;
    let totalPossiblePoints = 0;

    for (const attempt of attempts as any[]) {
      totalPointsObtained += attempt.puntos_obtenidos || 0;
      totalPossiblePoints += attempt.exercise?.points || 0;
    }

    if (totalPossiblePoints === 0) {
      return 0;
    }

    const grade = (totalPointsObtained / totalPossiblePoints) * 100;
    return Math.round(grade * 100) / 100;
  }

  /**
   * Get number of active students in a course
   * Active students are those with recent exercise attempts (last 7 days)
   * 
   * **Validates: Requirements 3.4**
   * 
   * @param courseId Course ID
   * @returns Number of active students
   */
  async getActiveStudentsByCourse(courseId: string): Promise<number> {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    // Get students enrolled in the course
    const enrollments = await Enrollment.findAll({
      where: {
        course_id: courseId,
      },
      attributes: ['user_id'],
      raw: true,
    });

    if (enrollments.length === 0) {
      return 0;
    }

    const studentIds = enrollments.map((e: any) => e.user_id);

    // Get unique students with recent attempts
    const activeStudents = await ExerciseAttempt.findAll({
      where: {
        user_id: {
          [Op.in]: studentIds,
        },
        attempted_at: {
          [Op.gte]: sevenDaysAgo,
        },
      },
      attributes: [[sequelize.fn('DISTINCT', sequelize.col('user_id')), 'user_id']],
      raw: true,
    });

    return activeStudents.length;
  }

  /**
   * Get progress distribution for a course
   * Groups enrollments by progress ranges
   * 
   * **Validates: Requirements 3.5**
   * 
   * @param courseId Course ID
   * @returns Progress distribution object
   */
  async getCourseProgressDistribution(courseId: string): Promise<ProgressDistribution> {
    const enrollments = await Enrollment.findAll({
      where: {
        course_id: courseId,
      },
      attributes: ['progreso'],
      raw: true,
    });

    const distribution: ProgressDistribution = {
      '0-25': 0,
      '26-50': 0,
      '51-75': 0,
      '76-100': 0,
    };

    for (const enrollment of enrollments as any[]) {
      const progress = enrollment.progreso;

      if (progress >= 0 && progress <= 25) {
        distribution['0-25']++;
      } else if (progress >= 26 && progress <= 50) {
        distribution['26-50']++;
      } else if (progress >= 51 && progress <= 75) {
        distribution['51-75']++;
      } else if (progress >= 76 && progress <= 100) {
        distribution['76-100']++;
      }
    }

    return distribution;
  }

  // ============================================================================
  // EXERCISE REPORTS
  // ============================================================================

  /**
   * Get detailed reports for all exercises
   * 
   * **Validates: Requirements 4.1-4.5**
   * 
   * @returns Array of exercise reports
   */
  async getExerciseReports(): Promise<ExerciseReport[]> {
    const exercises = await Exercise.findAll({
      attributes: ['id', 'title', 'topic', 'difficulty'],
      raw: true,
    });

    const reports: ExerciseReport[] = await Promise.all(
      exercises.map(async (exercise: any) => {
        const [attemptCount, successRate, averageTime, uniqueUsers] = await Promise.all([
          this.getExerciseAttemptCount(exercise.id),
          this.calculateExerciseSuccessRate(exercise.id),
          this.calculateExerciseAverageTime(exercise.id),
          this.getExerciseUniqueUsers(exercise.id),
        ]);

        return {
          id: exercise.id,
          title: exercise.title,
          topic: exercise.topic,
          difficulty: exercise.difficulty,
          attemptCount,
          successRate,
          averageTime,
          uniqueUsers,
        };
      })
    );

    return reports;
  }

  /**
   * Get total attempt count for an exercise
   * 
   * @param exerciseId Exercise ID
   * @returns Number of attempts
   */
  private async getExerciseAttemptCount(exerciseId: string): Promise<number> {
    const count = await ExerciseAttempt.count({
      where: {
        exercise_id: exerciseId,
      },
    });

    return count;
  }

  /**
   * Calculate success rate for an exercise
   * Success rate = (correct attempts / total attempts) * 100
   * 
   * **Validates: Requirements 4.2**
   * **Property 8: Exercise Success Rate Calculation**
   * 
   * @param exerciseId Exercise ID
   * @returns Success rate as a percentage (0-100)
   */
  async calculateExerciseSuccessRate(exerciseId: string): Promise<number> {
    const totalAttempts = await ExerciseAttempt.count({
      where: {
        exercise_id: exerciseId,
      },
    });

    if (totalAttempts === 0) {
      return 0;
    }

    const correctAttempts = await ExerciseAttempt.count({
      where: {
        exercise_id: exerciseId,
        es_correcto: true,
      },
    });

    const successRate = (correctAttempts / totalAttempts) * 100;
    return Math.round(successRate * 100) / 100;
  }

  /**
   * Calculate average time spent on an exercise
   * For now, we estimate 2 minutes per attempt
   * 
   * **Validates: Requirements 4.3**
   * 
   * @param exerciseId Exercise ID
   * @returns Average time in seconds
   */
  async calculateExerciseAverageTime(exerciseId: string): Promise<number> {
    const attemptCount = await ExerciseAttempt.count({
      where: {
        exercise_id: exerciseId,
      },
    });

    if (attemptCount === 0) {
      return 0;
    }

    // Estimate: 2 minutes (120 seconds) per attempt
    return 120;
  }

  /**
   * Get number of unique users who attempted an exercise
   * 
   * @param exerciseId Exercise ID
   * @returns Number of unique users
   */
  private async getExerciseUniqueUsers(exerciseId: string): Promise<number> {
    const uniqueUsers = await ExerciseAttempt.findAll({
      where: {
        exercise_id: exerciseId,
      },
      attributes: [[sequelize.fn('DISTINCT', sequelize.col('user_id')), 'user_id']],
      raw: true,
    });

    return uniqueUsers.length;
  }

  // ============================================================================
  // EXPORT METHODS
  // ============================================================================

  /**
   * Export report data to CSV format
   * 
   * **Validates: Requirements 5.1, 5.3, 5.5**
   * **Property 9: CSV Export Completeness**
   * **Property 11: Export Metadata Inclusion**
   * 
   * @param data Array of report data objects
   * @param type Type of report (students, courses, exercises)
   * @param filters Optional filters applied to the report
   * @returns CSV string
   */
  async exportToCSV(data: any[], type: string, filters?: Record<string, any>): Promise<string> {
    if (data.length === 0) {
      return '';
    }

    // Get column headers from first object
    const headers = Object.keys(data[0]);

    // Create CSV header row
    const headerRow = headers.map((header) => this.escapeCSVValue(header)).join(',');

    // Create data rows
    const dataRows = data.map((row) => {
      return headers
        .map((header) => {
          const value = row[header];
          return this.escapeCSVValue(this.formatCSVValue(value));
        })
        .join(',');
    });

    // Add metadata as comments at the top
    const metadata = this.generateExportMetadata(type, filters);
    const metadataRows = [
      `# Report Type: ${metadata.reportType}`,
      `# Generated: ${metadata.generatedAt}`,
      `# Filters: ${metadata.filters}`,
      `# Total Records: ${metadata.totalRecords}`,
      '',
    ];

    // Combine all parts
    const csvContent = [...metadataRows, headerRow, ...dataRows].join('\n');

    return csvContent;
  }

  /**
   * Export report data to JSON format
   * 
   * **Validates: Requirements 5.2, 5.3, 5.5**
   * **Property 10: JSON Export Validity**
   * **Property 11: Export Metadata Inclusion**
   * 
   * @param data Array of report data objects
   * @param type Type of report (students, courses, exercises)
   * @param filters Optional filters applied to the report
   * @returns JSON string
   */
  async exportToJSON(data: any[], type: string, filters?: Record<string, any>): Promise<string> {
    const metadata = this.generateExportMetadata(type, filters);

    const exportData = {
      metadata,
      data,
    };

    return JSON.stringify(exportData, null, 2);
  }

  /**
   * Generate metadata for exports
   * 
   * **Validates: Requirements 5.5**
   * 
   * @param type Type of report
   * @param filters Optional filters applied
   * @returns Metadata object
   */
  private generateExportMetadata(
    type: string,
    filters?: Record<string, any>
  ): {
    reportType: string;
    generatedAt: string;
    filters: string;
    totalRecords: number;
  } {
    const now = new Date();
    const generatedAt = now.toISOString();

    // Format filters as string
    let filtersStr = 'none';
    if (filters && Object.keys(filters).length > 0) {
      filtersStr = Object.entries(filters)
        .map(([key, value]) => `${key}=${value}`)
        .join(', ');
    }

    return {
      reportType: type,
      generatedAt,
      filters: filtersStr,
      totalRecords: 0, // Will be set by caller
    };
  }

  /**
   * Escape a value for CSV format
   * Handles quotes, commas, and newlines
   * 
   * @param value Value to escape
   * @returns Escaped value
   */
  private escapeCSVValue(value: string): string {
    if (value == null) {
      return '';
    }

    const stringValue = String(value);

    // If value contains comma, quote, or newline, wrap in quotes and escape quotes
    if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
      return `"${stringValue.replace(/"/g, '""')}"`;
    }

    return stringValue;
  }

  /**
   * Format a value for CSV output
   * Handles dates, objects, and null values
   * 
   * @param value Value to format
   * @returns Formatted value
   */
  private formatCSVValue(value: any): string {
    if (value == null) {
      return '';
    }

    if (value instanceof Date) {
      return value.toISOString();
    }

    if (typeof value === 'object') {
      return JSON.stringify(value);
    }

    return String(value);
  }
}

// Export singleton instance
export const reportsService = new ReportsService();
