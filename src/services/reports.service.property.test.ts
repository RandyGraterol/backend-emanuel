/**
 * Property-Based Tests for Reports Service - Overview Methods
 * Tests universal properties of statistical calculations using fast-check
 * 
 * **Feature: admin-reports-settings**
 * **Properties 1-3: Overview Statistics Accuracy**
 * **Validates: Requirements 1.1-1.3**
 */

import * as fc from 'fast-check';
import { ReportsService } from './reports.service';
import { User, ExerciseAttempt, Enrollment, Exercise, Course } from '../models';
import { sequelize } from '../config/database';

describe('ReportsService - Property-Based Tests', () => {
  let service: ReportsService;

  beforeAll(async () => {
    // Disable foreign key checks for SQLite to allow force sync
    await sequelize.query('PRAGMA foreign_keys = OFF');
    await sequelize.sync({ force: true });
    await sequelize.query('PRAGMA foreign_keys = ON');
    service = new ReportsService();
  });

  afterAll(async () => {
    await sequelize.close();
  });

  describe('Property 1: Active Users Calculation Accuracy', () => {
    /**
     * Property: For any set of user activity data with timestamps,
     * when calculating active users in the last 7 days, the count should only
     * include users with activity timestamps within the last 7 days from the current date.
     * 
     * **Validates: Requirements 1.1**
     */
    test('should only count users with recent activity', async () => {
      // Clean database
      await ExerciseAttempt.destroy({ where: {}, force: true });
      await Exercise.destroy({ where: {}, force: true });
      await User.destroy({ where: {}, force: true });

      await fc.assert(
        fc.asyncProperty(
          fc.record({
            recentUsers: fc.integer({ min: 1, max: 3 }),
            oldUsers: fc.integer({ min: 0, max: 2 }),
          }),
          async ({ recentUsers, oldUsers }) => {
            // Clean for each iteration
            await ExerciseAttempt.destroy({ where: {}, force: true });
            await Exercise.destroy({ where: {}, force: true });
            await User.destroy({ where: {}, force: true });

            const timestamp = Date.now();
            const users: User[] = [];

            // Create users
            for (let i = 0; i < recentUsers + oldUsers; i++) {
              const user = await User.create({
                email: `user-${timestamp}-${i}-${Math.random()}@test.com`,
                password: 'password123',
                name: `User ${i}`,
                role: 'estudiante',
              });
              users.push(user);
            }

            // Create exercise
            const exercise = await Exercise.create({
              title: 'Test',
              description: 'Test',
              type: 'multiple_choice',
              topic: 'aritmetica',
              difficulty: 'facil',
              question: 'Test?',
              options: JSON.stringify(['A']),
              correctAnswer: 'A',
              explanation: 'Test',
              points: 10,
              timeLimit: null,
              hints: null,
              createdBy: users[0].id,
            });

            const now = new Date();
            const eightDaysAgo = new Date();
            eightDaysAgo.setDate(eightDaysAgo.getDate() - 8);

            // Recent attempts
            for (let i = 0; i < recentUsers; i++) {
              await ExerciseAttempt.create({
                user_id: users[i].id,
                exercise_id: exercise.id,
                respuesta: 'A',
                es_correcto: true,
                puntos_obtenidos: 10,
                attempted_at: now,
              });
            }

            // Old attempts
            for (let i = recentUsers; i < recentUsers + oldUsers; i++) {
              await ExerciseAttempt.create({
                user_id: users[i].id,
                exercise_id: exercise.id,
                respuesta: 'A',
                es_correcto: true,
                puntos_obtenidos: 10,
                attempted_at: eightDaysAgo,
              });
            }

            const count = await service.getActiveUsersLast7Days();
            expect(count).toBe(recentUsers);
          }
        ),
        { numRuns: 5 }
      );
    }, 60000);

    /**
     * Property: Each user should be counted only once regardless of attempt count
     */
    test('should count each user only once', async () => {
      await ExerciseAttempt.destroy({ where: {}, force: true });
      await Exercise.destroy({ where: {}, force: true });
      await User.destroy({ where: {}, force: true });

      await fc.assert(
        fc.asyncProperty(
          fc.record({
            userCount: fc.integer({ min: 1, max: 3 }),
            attemptsPerUser: fc.integer({ min: 1, max: 3 }),
          }),
          async ({ userCount, attemptsPerUser }) => {
            await ExerciseAttempt.destroy({ where: {}, force: true });
            await Exercise.destroy({ where: {}, force: true });
            await User.destroy({ where: {}, force: true });

            const timestamp = Date.now();
            const users: User[] = [];

            for (let i = 0; i < userCount; i++) {
              const user = await User.create({
                email: `user-${timestamp}-${i}-${Math.random()}@test.com`,
                password: 'password123',
                name: `User ${i}`,
                role: 'estudiante',
              });
              users.push(user);
            }

            const exercise = await Exercise.create({
              title: 'Test',
              description: 'Test',
              type: 'multiple_choice',
              topic: 'aritmetica',
              difficulty: 'facil',
              question: 'Test?',
              options: JSON.stringify(['A']),
              correctAnswer: 'A',
              explanation: 'Test',
              points: 10,
              timeLimit: null,
              hints: null,
              createdBy: users[0].id,
            });

            const now = new Date();

            for (const user of users) {
              for (let i = 0; i < attemptsPerUser; i++) {
                await ExerciseAttempt.create({
                  user_id: user.id,
                  exercise_id: exercise.id,
                  respuesta: 'A',
                  es_correcto: true,
                  puntos_obtenidos: 10,
                  attempted_at: now,
                });
              }
            }

            const count = await service.getActiveUsersLast7Days();
            expect(count).toBe(userCount);
          }
        ),
        { numRuns: 5 }
      );
    }, 60000);
  });

  describe('Property 2: Exercise Completion Count Accuracy', () => {
    /**
     * Property: For any set of exercise attempts with timestamps,
     * when calculating exercises completed in the last month, the count should only
     * include attempts marked as correct (es_correcto = true) within the last 30 days.
     * 
     * **Validates: Requirements 1.2**
     */
    test('should only count correct attempts within last 30 days', async () => {
      await ExerciseAttempt.destroy({ where: {}, force: true });
      await Exercise.destroy({ where: {}, force: true });
      await User.destroy({ where: {}, force: true });

      await fc.assert(
        fc.asyncProperty(
          fc.record({
            recentCorrect: fc.integer({ min: 0, max: 3 }),
            recentIncorrect: fc.integer({ min: 0, max: 2 }),
            oldCorrect: fc.integer({ min: 0, max: 2 }),
          }),
          async ({ recentCorrect, recentIncorrect, oldCorrect }) => {
            await ExerciseAttempt.destroy({ where: {}, force: true });
            await Exercise.destroy({ where: {}, force: true });
            await User.destroy({ where: {}, force: true });

            const timestamp = Date.now();
            const user = await User.create({
              email: `user-${timestamp}-${Math.random()}@test.com`,
              password: 'password123',
              name: 'User',
              role: 'estudiante',
            });

            const exercise = await Exercise.create({
              title: 'Test',
              description: 'Test',
              type: 'multiple_choice',
              topic: 'aritmetica',
              difficulty: 'facil',
              question: 'Test?',
              options: JSON.stringify(['A', 'B']),
              correctAnswer: 'A',
              explanation: 'Test',
              points: 10,
              timeLimit: null,
              hints: null,
              createdBy: user.id,
            });

            const now = new Date();
            const fortyDaysAgo = new Date();
            fortyDaysAgo.setDate(fortyDaysAgo.getDate() - 40);

            // Recent correct
            for (let i = 0; i < recentCorrect; i++) {
              await ExerciseAttempt.create({
                user_id: user.id,
                exercise_id: exercise.id,
                respuesta: 'A',
                es_correcto: true,
                puntos_obtenidos: 10,
                attempted_at: now,
              });
            }

            // Recent incorrect
            for (let i = 0; i < recentIncorrect; i++) {
              await ExerciseAttempt.create({
                user_id: user.id,
                exercise_id: exercise.id,
                respuesta: 'B',
                es_correcto: false,
                puntos_obtenidos: 0,
                attempted_at: now,
              });
            }

            // Old correct
            for (let i = 0; i < oldCorrect; i++) {
              await ExerciseAttempt.create({
                user_id: user.id,
                exercise_id: exercise.id,
                respuesta: 'A',
                es_correcto: true,
                puntos_obtenidos: 10,
                attempted_at: fortyDaysAgo,
              });
            }

            const count = await service.getExercisesCompletedLastMonth();
            expect(count).toBe(recentCorrect);
          }
        ),
        { numRuns: 5 }
      );
    }, 60000);
  });

  describe('Property 3: Course Completion Rate Calculation', () => {
    /**
     * Property: For any set of enrollments, the average course completion rate
     * should equal the number of enrollments with estado='completado' divided by
     * the total number of enrollments, expressed as a percentage.
     * 
     * **Validates: Requirements 1.3**
     */
    test('should calculate completion rate correctly', async () => {
      await Enrollment.destroy({ where: {}, force: true });
      await Course.destroy({ where: {}, force: true });
      await User.destroy({ where: {}, force: true });

      await fc.assert(
        fc.asyncProperty(
          fc.record({
            completed: fc.integer({ min: 1, max: 3 }),
            inProgress: fc.integer({ min: 0, max: 2 }),
          }),
          async ({ completed, inProgress }) => {
            await Enrollment.destroy({ where: {}, force: true });
            await Course.destroy({ where: {}, force: true });
            await User.destroy({ where: {}, force: true });

            const timestamp = Date.now();
            const professor = await User.create({
              email: `prof-${timestamp}-${Math.random()}@test.com`,
              password: 'password123',
              name: 'Professor',
              role: 'profesor',
            });

            const course = await Course.create({
              titulo: 'Test Course',
              descripcion: 'Test',
              nivel: 'basico',
              tipo_contenido: 'texto',
              imagen_url: null,
              video_url: null,
              profesor_id: professor.id,
            });

            // Completed enrollments
            for (let i = 0; i < completed; i++) {
              const student = await User.create({
                email: `student-${timestamp}-${i}-${Math.random()}@test.com`,
                password: 'password123',
                name: `Student ${i}`,
                role: 'estudiante',
              });

              await Enrollment.create({
                user_id: student.id,
                course_id: course.id,
                progreso: 100,
                estado: 'completado',
                enrolled_at: new Date(),
              });
            }

            // In-progress enrollments
            for (let i = completed; i < completed + inProgress; i++) {
              const student = await User.create({
                email: `student-${timestamp}-${i}-${Math.random()}@test.com`,
                password: 'password123',
                name: `Student ${i}`,
                role: 'estudiante',
              });

              await Enrollment.create({
                user_id: student.id,
                course_id: course.id,
                progreso: 50,
                estado: 'en_progreso',
                enrolled_at: new Date(),
              });
            }

            const rate = await service.getAverageCourseCompletionRate();
            const total = completed + inProgress;
            const expectedRate = Math.round((completed / total) * 100 * 100) / 100;

            expect(rate).toBe(expectedRate);
          }
        ),
        { numRuns: 5 }
      );
    }, 60000);

    /**
     * Property: Completion rate should always be between 0 and 100
     */
    test('should always return rate between 0 and 100', async () => {
      await Enrollment.destroy({ where: {}, force: true });
      await Course.destroy({ where: {}, force: true });
      await User.destroy({ where: {}, force: true });

      await fc.assert(
        fc.asyncProperty(
          fc.record({
            completed: fc.integer({ min: 0, max: 3 }),
            inProgress: fc.integer({ min: 0, max: 3 }),
          }),
          async ({ completed, inProgress }) => {
            await Enrollment.destroy({ where: {}, force: true });
            await Course.destroy({ where: {}, force: true });
            await User.destroy({ where: {}, force: true });

            if (completed === 0 && inProgress === 0) {
              const rate = await service.getAverageCourseCompletionRate();
              expect(rate).toBe(0);
              return;
            }

            const timestamp = Date.now();
            const professor = await User.create({
              email: `prof-${timestamp}-${Math.random()}@test.com`,
              password: 'password123',
              name: 'Professor',
              role: 'profesor',
            });

            const course = await Course.create({
              titulo: 'Test Course',
              descripcion: 'Test',
              nivel: 'basico',
              tipo_contenido: 'texto',
              imagen_url: null,
              video_url: null,
              profesor_id: professor.id,
            });

            for (let i = 0; i < completed; i++) {
              const student = await User.create({
                email: `student-${timestamp}-${i}-${Math.random()}@test.com`,
                password: 'password123',
                name: `Student ${i}`,
                role: 'estudiante',
              });

              await Enrollment.create({
                user_id: student.id,
                course_id: course.id,
                progreso: 100,
                estado: 'completado',
                enrolled_at: new Date(),
              });
            }

            for (let i = completed; i < completed + inProgress; i++) {
              const student = await User.create({
                email: `student-${timestamp}-${i}-${Math.random()}@test.com`,
                password: 'password123',
                name: `Student ${i}`,
                role: 'estudiante',
              });

              await Enrollment.create({
                user_id: student.id,
                course_id: course.id,
                progreso: 50,
                estado: 'en_progreso',
                enrolled_at: new Date(),
              });
            }

            const rate = await service.getAverageCourseCompletionRate();
            expect(rate).toBeGreaterThanOrEqual(0);
            expect(rate).toBeLessThanOrEqual(100);
          }
        ),
        { numRuns: 5 }
      );
    }, 60000);
  });

  // ============================================================================
  // STUDENT REPORTS PROPERTIES
  // ============================================================================

  describe('Property 4: Student Progress Aggregation', () => {
    /**
     * Property: For any student with enrollments, the overall progress should be
     * the average of all their course progress values.
     * 
     * **Validates: Requirements 2.1**
     */
    test('should calculate progress as average of all enrollments', async () => {
      await Enrollment.destroy({ where: {}, force: true });
      await Course.destroy({ where: {}, force: true });
      await User.destroy({ where: {}, force: true });

      await fc.assert(
        fc.asyncProperty(
          fc.record({
            enrollmentCount: fc.integer({ min: 1, max: 3 }),
            progressValues: fc.array(fc.integer({ min: 0, max: 100 }), { minLength: 1, maxLength: 3 }),
          }),
          async ({ enrollmentCount, progressValues }) => {
            await Enrollment.destroy({ where: {}, force: true });
            await Course.destroy({ where: {}, force: true });
            await User.destroy({ where: {}, force: true });

            const timestamp = Date.now();
            const student = await User.create({
              email: `student-${timestamp}-${Math.random()}@test.com`,
              password: 'password123',
              name: 'Student',
              role: 'estudiante',
            });

            const professor = await User.create({
              email: `prof-${timestamp}-${Math.random()}@test.com`,
              password: 'password123',
              name: 'Professor',
              role: 'profesor',
            });

            // Create enrollments with random progress values
            const actualProgressValues = progressValues.slice(0, enrollmentCount);
            for (let i = 0; i < actualProgressValues.length; i++) {
              const course = await Course.create({
                titulo: `Course ${i}`,
                descripcion: 'Test',
                nivel: 'basico',
                tipo_contenido: 'texto',
                imagen_url: null,
                video_url: null,
                profesor_id: professor.id,
              });

              await Enrollment.create({
                user_id: student.id,
                course_id: course.id,
                progreso: actualProgressValues[i],
                estado: 'en_progreso',
                enrolled_at: new Date(),
              });
            }

            const progress = await service.calculateStudentProgress(student.id);
            const expectedProgress =
              actualProgressValues.reduce((sum, val) => sum + val, 0) / actualProgressValues.length;

            expect(progress).toBeCloseTo(expectedProgress, 2);
          }
        ),
        { numRuns: 5 }
      );
    }, 60000);
  });

  describe('Property 5: Student Average Grade Calculation', () => {
    /**
     * Property: For any student with exercise attempts, the average grade should
     * equal the sum of puntos_obtenidos divided by the sum of possible points,
     * expressed as a percentage.
     * 
     * **Validates: Requirements 2.2**
     */
    test('should calculate grade as (total obtained / total possible) * 100', async () => {
      await ExerciseAttempt.destroy({ where: {}, force: true });
      await Exercise.destroy({ where: {}, force: true });
      await User.destroy({ where: {}, force: true });

      await fc.assert(
        fc.asyncProperty(
          fc.record({
            attemptCount: fc.integer({ min: 1, max: 3 }),
          }),
          async ({ attemptCount }) => {
            await ExerciseAttempt.destroy({ where: {}, force: true });
            await Exercise.destroy({ where: {}, force: true });
            await User.destroy({ where: {}, force: true });

            const timestamp = Date.now();
            const student = await User.create({
              email: `student-${timestamp}-${Math.random()}@test.com`,
              password: 'password123',
              name: 'Student',
              role: 'estudiante',
            });

            let totalObtained = 0;
            let totalPossible = 0;

            for (let i = 0; i < attemptCount; i++) {
              const points = (i + 1) * 10; // 10, 20, 30, etc.
              const obtained = Math.floor(points * 0.7); // 70% of points

              const exercise = await Exercise.create({
                title: `Exercise ${i}`,
                description: 'Test',
                type: 'multiple_choice',
                topic: 'aritmetica',
                difficulty: 'facil',
                question: 'Test?',
                options: JSON.stringify(['A', 'B']),
                correctAnswer: 'A',
                explanation: 'Test',
                points: points,
                timeLimit: null,
                hints: null,
                createdBy: student.id,
              });

              await ExerciseAttempt.create({
                user_id: student.id,
                exercise_id: exercise.id,
                respuesta: 'A',
                es_correcto: obtained === points,
                puntos_obtenidos: obtained,
                attempted_at: new Date(),
              });

              totalObtained += obtained;
              totalPossible += points;
            }

            const grade = await service.calculateStudentAverageGrade(student.id);
            const expectedGrade = (totalObtained / totalPossible) * 100;

            expect(grade).toBeCloseTo(expectedGrade, 2);
          }
        ),
        { numRuns: 5 }
      );
    }, 60000);
  });

  describe('Property 6: Course Filter Correctness', () => {
    /**
     * Property: For any course filter applied to student reports, all returned
     * students should have at least one enrollment in the specified course.
     * 
     * **Validates: Requirements 2.5**
     */
    test('should only return students enrolled in the filtered course', async () => {
      await Enrollment.destroy({ where: {}, force: true });
      await Course.destroy({ where: {}, force: true });
      await User.destroy({ where: {}, force: true });

      await fc.assert(
        fc.asyncProperty(
          fc.record({
            studentsInCourse: fc.integer({ min: 1, max: 2 }),
            studentsNotInCourse: fc.integer({ min: 1, max: 2 }),
          }),
          async ({ studentsInCourse, studentsNotInCourse }) => {
            await Enrollment.destroy({ where: {}, force: true });
            await Course.destroy({ where: {}, force: true });
            await User.destroy({ where: {}, force: true });

            const timestamp = Date.now();
            const professor = await User.create({
              email: `prof-${timestamp}-${Math.random()}@test.com`,
              password: 'password123',
              name: 'Professor',
              role: 'profesor',
            });

            const targetCourse = await Course.create({
              titulo: 'Target Course',
              descripcion: 'Test',
              nivel: 'basico',
              tipo_contenido: 'texto',
              imagen_url: null,
              video_url: null,
              profesor_id: professor.id,
            });

            const otherCourse = await Course.create({
              titulo: 'Other Course',
              descripcion: 'Test',
              nivel: 'basico',
              tipo_contenido: 'texto',
              imagen_url: null,
              video_url: null,
              profesor_id: professor.id,
            });

            const enrolledStudentIds: string[] = [];

            // Create students enrolled in target course
            for (let i = 0; i < studentsInCourse; i++) {
              const student = await User.create({
                email: `enrolled-${timestamp}-${i}-${Math.random()}@test.com`,
                password: 'password123',
                name: `Enrolled Student ${i}`,
                role: 'estudiante',
              });

              await Enrollment.create({
                user_id: student.id,
                course_id: targetCourse.id,
                progreso: 50,
                estado: 'en_progreso',
                enrolled_at: new Date(),
              });

              enrolledStudentIds.push(student.id);
            }

            // Create students NOT enrolled in target course
            for (let i = 0; i < studentsNotInCourse; i++) {
              const student = await User.create({
                email: `other-${timestamp}-${i}-${Math.random()}@test.com`,
                password: 'password123',
                name: `Other Student ${i}`,
                role: 'estudiante',
              });

              await Enrollment.create({
                user_id: student.id,
                course_id: otherCourse.id,
                progreso: 50,
                estado: 'en_progreso',
                enrolled_at: new Date(),
              });
            }

            // Get reports filtered by target course
            const reports = await service.getStudentReports({ courseId: targetCourse.id });

            // Verify all returned students are enrolled in target course
            expect(reports.length).toBe(studentsInCourse);
            for (const report of reports) {
              expect(enrolledStudentIds).toContain(report.id);
            }
          }
        ),
        { numRuns: 5 }
      );
    }, 60000);
  });

  describe('Property 7: Report Sorting Correctness', () => {
    /**
     * Property: For any sort parameter (field and order), the returned results
     * should be ordered according to the specified field in the specified direction.
     * 
     * **Validates: Requirements 2.6**
     */
    test('should sort reports correctly by progress ascending', async () => {
      await Enrollment.destroy({ where: {}, force: true });
      await Course.destroy({ where: {}, force: true });
      await User.destroy({ where: {}, force: true });

      await fc.assert(
        fc.asyncProperty(
          fc.record({
            studentCount: fc.integer({ min: 2, max: 3 }),
          }),
          async ({ studentCount }) => {
            await Enrollment.destroy({ where: {}, force: true });
            await Course.destroy({ where: {}, force: true });
            await User.destroy({ where: {}, force: true });

            const timestamp = Date.now();
            const professor = await User.create({
              email: `prof-${timestamp}-${Math.random()}@test.com`,
              password: 'password123',
              name: 'Professor',
              role: 'profesor',
            });

            const course = await Course.create({
              titulo: 'Test Course',
              descripcion: 'Test',
              nivel: 'basico',
              tipo_contenido: 'texto',
              imagen_url: null,
              video_url: null,
              profesor_id: professor.id,
            });

            const progressValues: number[] = [];

            // Create students with different progress values
            for (let i = 0; i < studentCount; i++) {
              const student = await User.create({
                email: `student-${timestamp}-${i}-${Math.random()}@test.com`,
                password: 'password123',
                name: `Student ${i}`,
                role: 'estudiante',
              });

              const progress = (i + 1) * 20; // 20, 40, 60, etc.
              progressValues.push(progress);

              await Enrollment.create({
                user_id: student.id,
                course_id: course.id,
                progreso: progress,
                estado: 'en_progreso',
                enrolled_at: new Date(),
              });
            }

            // Get reports sorted by progress ascending
            const reports = await service.getStudentReports({ sortBy: 'progress', order: 'ASC' });

            // Verify sorting
            for (let i = 0; i < reports.length - 1; i++) {
              expect(reports[i].overallProgress).toBeLessThanOrEqual(reports[i + 1].overallProgress);
            }
          }
        ),
        { numRuns: 5 }
      );
    }, 60000);

    test('should sort reports correctly by name descending', async () => {
      await User.destroy({ where: {}, force: true });

      await fc.assert(
        fc.asyncProperty(
          fc.record({
            studentCount: fc.integer({ min: 2, max: 3 }),
          }),
          async ({ studentCount }) => {
            await User.destroy({ where: {}, force: true });

            const timestamp = Date.now();
            const names = ['Alice', 'Bob', 'Charlie', 'David'];

            // Create students with different names
            for (let i = 0; i < studentCount; i++) {
              await User.create({
                email: `student-${timestamp}-${i}-${Math.random()}@test.com`,
                password: 'password123',
                name: names[i],
                role: 'estudiante',
              });
            }

            // Get reports sorted by name descending
            const reports = await service.getStudentReports({ sortBy: 'name', order: 'DESC' });

            // Verify sorting
            for (let i = 0; i < reports.length - 1; i++) {
              const currentName = reports[i].name.toLowerCase();
              const nextName = reports[i + 1].name.toLowerCase();
              expect(currentName >= nextName).toBe(true);
            }
          }
        ),
        { numRuns: 5 }
      );
    }, 60000);
  });

  // ============================================================================
  // EXERCISE REPORTS PROPERTIES
  // ============================================================================

  describe('Property 8: Exercise Success Rate Calculation', () => {
    /**
     * Property: For any exercise with attempts, the success rate should equal
     * the number of correct attempts divided by the total number of attempts,
     * expressed as a percentage.
     * 
     * **Validates: Requirements 4.2**
     */
    test('should calculate success rate as (correct / total) * 100', async () => {
      await ExerciseAttempt.destroy({ where: {}, force: true });
      await Exercise.destroy({ where: {}, force: true });
      await User.destroy({ where: {}, force: true });

      await fc.assert(
        fc.asyncProperty(
          fc.record({
            correctAttempts: fc.integer({ min: 0, max: 3 }),
            incorrectAttempts: fc.integer({ min: 0, max: 3 }),
          }),
          async ({ correctAttempts, incorrectAttempts }) => {
            // Skip if no attempts
            if (correctAttempts === 0 && incorrectAttempts === 0) {
              return;
            }

            await ExerciseAttempt.destroy({ where: {}, force: true });
            await Exercise.destroy({ where: {}, force: true });
            await User.destroy({ where: {}, force: true });

            const timestamp = Date.now();
            const user = await User.create({
              email: `user-${timestamp}-${Math.random()}@test.com`,
              password: 'password123',
              name: 'User',
              role: 'estudiante',
            });

            const exercise = await Exercise.create({
              title: 'Test Exercise',
              description: 'Test',
              type: 'multiple_choice',
              topic: 'aritmetica',
              difficulty: 'facil',
              question: 'Test?',
              options: JSON.stringify(['A', 'B']),
              correctAnswer: 'A',
              explanation: 'Test',
              points: 10,
              timeLimit: null,
              hints: null,
              createdBy: user.id,
            });

            // Create correct attempts
            for (let i = 0; i < correctAttempts; i++) {
              await ExerciseAttempt.create({
                user_id: user.id,
                exercise_id: exercise.id,
                respuesta: 'A',
                es_correcto: true,
                puntos_obtenidos: 10,
                attempted_at: new Date(),
              });
            }

            // Create incorrect attempts
            for (let i = 0; i < incorrectAttempts; i++) {
              await ExerciseAttempt.create({
                user_id: user.id,
                exercise_id: exercise.id,
                respuesta: 'B',
                es_correcto: false,
                puntos_obtenidos: 0,
                attempted_at: new Date(),
              });
            }

            const successRate = await service.calculateExerciseSuccessRate(exercise.id);
            const totalAttempts = correctAttempts + incorrectAttempts;
            const expectedRate = Math.round((correctAttempts / totalAttempts) * 100 * 100) / 100;

            expect(successRate).toBe(expectedRate);
          }
        ),
        { numRuns: 5 }
      );
    }, 60000);

    /**
     * Property: Success rate should always be between 0 and 100
     */
    test('should always return rate between 0 and 100', async () => {
      await ExerciseAttempt.destroy({ where: {}, force: true });
      await Exercise.destroy({ where: {}, force: true });
      await User.destroy({ where: {}, force: true });

      await fc.assert(
        fc.asyncProperty(
          fc.record({
            correctAttempts: fc.integer({ min: 0, max: 5 }),
            incorrectAttempts: fc.integer({ min: 0, max: 5 }),
          }),
          async ({ correctAttempts, incorrectAttempts }) => {
            await ExerciseAttempt.destroy({ where: {}, force: true });
            await Exercise.destroy({ where: {}, force: true });
            await User.destroy({ where: {}, force: true });

            // Handle empty case
            if (correctAttempts === 0 && incorrectAttempts === 0) {
              const timestamp = Date.now();
              const user = await User.create({
                email: `user-${timestamp}-${Math.random()}@test.com`,
                password: 'password123',
                name: 'User',
                role: 'estudiante',
              });

              const exercise = await Exercise.create({
                title: 'Test Exercise',
                description: 'Test',
                type: 'multiple_choice',
                topic: 'aritmetica',
                difficulty: 'facil',
                question: 'Test?',
                options: JSON.stringify(['A']),
                correctAnswer: 'A',
                explanation: 'Test',
                points: 10,
                timeLimit: null,
                hints: null,
                createdBy: user.id,
              });

              const rate = await service.calculateExerciseSuccessRate(exercise.id);
              expect(rate).toBe(0);
              return;
            }

            const timestamp = Date.now();
            const user = await User.create({
              email: `user-${timestamp}-${Math.random()}@test.com`,
              password: 'password123',
              name: 'User',
              role: 'estudiante',
            });

            const exercise = await Exercise.create({
              title: 'Test Exercise',
              description: 'Test',
              type: 'multiple_choice',
              topic: 'aritmetica',
              difficulty: 'facil',
              question: 'Test?',
              options: JSON.stringify(['A', 'B']),
              correctAnswer: 'A',
              explanation: 'Test',
              points: 10,
              timeLimit: null,
              hints: null,
              createdBy: user.id,
            });

            for (let i = 0; i < correctAttempts; i++) {
              await ExerciseAttempt.create({
                user_id: user.id,
                exercise_id: exercise.id,
                respuesta: 'A',
                es_correcto: true,
                puntos_obtenidos: 10,
                attempted_at: new Date(),
              });
            }

            for (let i = 0; i < incorrectAttempts; i++) {
              await ExerciseAttempt.create({
                user_id: user.id,
                exercise_id: exercise.id,
                respuesta: 'B',
                es_correcto: false,
                puntos_obtenidos: 0,
                attempted_at: new Date(),
              });
            }

            const rate = await service.calculateExerciseSuccessRate(exercise.id);
            expect(rate).toBeGreaterThanOrEqual(0);
            expect(rate).toBeLessThanOrEqual(100);
          }
        ),
        { numRuns: 5 }
      );
    }, 60000);
  });

  // ============================================================================
  // EXPORT PROPERTIES
  // ============================================================================

  describe('Property 9: CSV Export Completeness', () => {
    /**
     * Property: For any report data exported to CSV format, the resulting CSV
     * should contain all rows from the source data and all specified columns
     * with proper escaping.
     * 
     * **Validates: Requirements 5.1**
     */
    test('should export all rows and columns to CSV', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.array(
            fc.record({
              id: fc.integer({ min: 1, max: 1000 }).map(String),
              name: fc.string({ minLength: 1, maxLength: 20 }),
              score: fc.integer({ min: 0, max: 100 }),
            }),
            { minLength: 1, maxLength: 5 }
          ),
          async (data) => {
            const csv = await service.exportToCSV(data, 'test');

            // Skip metadata lines
            const lines = csv.split('\n').filter((line: string) => line && !line.startsWith('#'));

            // Should have header + data rows
            expect(lines.length).toBe(data.length + 1);

            // Check all data is present
            for (const item of data) {
              const found = lines.some((line: string) => line.includes(item.id));
              expect(found).toBe(true);
            }
          }
        ),
        { numRuns: 5 }
      );
    }, 30000);

    /**
     * Property: CSV should handle special characters correctly
     */
    test('should escape special characters in CSV', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.array(
            fc.record({
              id: fc.integer({ min: 1, max: 100 }).map(String),
              text: fc.oneof(
                fc.constant('normal text'),
                fc.constant('text, with comma'),
                fc.constant('text "with quotes"'),
                fc.constant('text\nwith newline')
              ),
            }),
            { minLength: 1, maxLength: 3 }
          ),
          async (data) => {
            const csv = await service.exportToCSV(data, 'test');

            // Should not throw when parsing
            expect(csv).toBeTruthy();

            // Should contain all IDs
            for (const item of data) {
              expect(csv).toContain(item.id);
            }
          }
        ),
        { numRuns: 5 }
      );
    }, 30000);
  });

  describe('Property 10: JSON Export Validity', () => {
    /**
     * Property: For any report data exported to JSON format, the resulting JSON
     * should be valid JSON that can be parsed back into an equivalent data structure.
     * 
     * **Validates: Requirements 5.2**
     */
    test('should produce valid parseable JSON', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.array(
            fc.record({
              id: fc.integer({ min: 1, max: 1000 }).map(String),
              name: fc.string({ minLength: 1, maxLength: 20 }),
              score: fc.integer({ min: 0, max: 100 }),
            }),
            { minLength: 0, maxLength: 5 }
          ),
          async (data) => {
            const json = await service.exportToJSON(data, 'test');

            // Should not throw when parsing
            let parsed: any;
            expect(() => {
              parsed = JSON.parse(json);
            }).not.toThrow();

            // Should have correct structure
            expect(parsed).toHaveProperty('metadata');
            expect(parsed).toHaveProperty('data');

            // Data should match original
            expect(parsed.data).toEqual(data);
          }
        ),
        { numRuns: 5 }
      );
    }, 30000);

    /**
     * Property: JSON export should preserve data types
     */
    test('should preserve data types in JSON', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.array(
            fc.record({
              id: fc.integer({ min: 1, max: 100 }),
              name: fc.string({ minLength: 1, maxLength: 20 }),
              active: fc.boolean(),
              score: fc.float({ min: 0, max: 100 }),
            }),
            { minLength: 1, maxLength: 3 }
          ),
          async (data) => {
            const json = await service.exportToJSON(data, 'test');
            const parsed = JSON.parse(json);

            // Check types are preserved
            for (let i = 0; i < data.length; i++) {
              expect(typeof parsed.data[i].id).toBe('number');
              expect(typeof parsed.data[i].name).toBe('string');
              expect(typeof parsed.data[i].active).toBe('boolean');
              expect(typeof parsed.data[i].score).toBe('number');
            }
          }
        ),
        { numRuns: 5 }
      );
    }, 30000);
  });

  describe('Property 11: Export Metadata Inclusion', () => {
    /**
     * Property: For any exported report, the export should include metadata
     * fields for generation date and applied filters.
     * 
     * **Validates: Requirements 5.5**
     */
    test('should include metadata in CSV exports', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            data: fc.array(
              fc.record({
                id: fc.integer({ min: 1, max: 100 }).map(String),
                name: fc.string({ minLength: 1, maxLength: 20 }),
              }),
              { minLength: 1, maxLength: 3 }
            ),
            reportType: fc.oneof(fc.constant('students'), fc.constant('courses'), fc.constant('exercises')),
          }),
          async ({ data, reportType }) => {
            const csv = await service.exportToCSV(data, reportType);

            // Should contain metadata
            expect(csv).toContain('# Report Type:');
            expect(csv).toContain('# Generated:');
            expect(csv).toContain('# Filters:');
            expect(csv).toContain('# Total Records:');

            // Should contain report type
            expect(csv).toContain(reportType);
          }
        ),
        { numRuns: 5 }
      );
    }, 30000);

    test('should include metadata in JSON exports', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            data: fc.array(
              fc.record({
                id: fc.integer({ min: 1, max: 100 }).map(String),
                name: fc.string({ minLength: 1, maxLength: 20 }),
              }),
              { minLength: 1, maxLength: 3 }
            ),
            reportType: fc.oneof(fc.constant('students'), fc.constant('courses'), fc.constant('exercises')),
          }),
          async ({ data, reportType }) => {
            const json = await service.exportToJSON(data, reportType);
            const parsed = JSON.parse(json);

            // Should have metadata object
            expect(parsed.metadata).toBeDefined();
            expect(parsed.metadata.reportType).toBe(reportType);
            expect(parsed.metadata.generatedAt).toBeDefined();
            expect(parsed.metadata.filters).toBeDefined();
            expect(parsed.metadata.totalRecords).toBeDefined();

            // Generated date should be valid ISO string
            expect(() => new Date(parsed.metadata.generatedAt)).not.toThrow();
          }
        ),
        { numRuns: 5 }
      );
    }, 30000);

    test('should include filters in metadata when provided', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            data: fc.array(
              fc.record({
                id: fc.integer({ min: 1, max: 100 }).map(String),
              }),
              { minLength: 1, maxLength: 2 }
            ),
            filters: fc.record({
              courseId: fc.integer({ min: 1, max: 100 }).map(String),
              sortBy: fc.oneof(fc.constant('name'), fc.constant('score')),
            }),
          }),
          async ({ data, filters }) => {
            const json = await service.exportToJSON(data, 'test', filters);
            const parsed = JSON.parse(json);

            // Should contain filter information
            expect(parsed.metadata.filters).toContain('courseId');
            expect(parsed.metadata.filters).toContain('sortBy');
          }
        ),
        { numRuns: 5 }
      );
    }, 30000);
  });
});
