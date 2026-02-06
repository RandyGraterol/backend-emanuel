/**
 * Reports Controller Integration Tests
 * Tests HTTP endpoints for reports functionality
 * 
 * **Validates: Requirements 9.1-9.7, 14.1, 15.1, 15.3**
 */

import request from 'supertest';
import { createApp } from '../app';
import { sequelize } from '../config/database';
import { User, Course, Exercise, Enrollment, ExerciseAttempt } from '../models';
import { generateToken } from '../utils/jwt';
import { cacheService } from '../services/cache.service';

const app = createApp();

describe('Reports Controller Integration Tests', () => {
  let adminToken: string;
  let studentToken: string;
  let adminUser: any;
  let studentUser: any;
  let course: any;
  let exercise: any;

  beforeAll(async () => {
    await sequelize.sync({ force: true });

    // Create admin user
    adminUser = await User.create({
      name: 'Admin User',
      email: 'admin-reports@test.com',
      password: 'hashedpassword',
      role: 'admin',
    });

    // Create student user
    studentUser = await User.create({
      name: 'Student User',
      email: 'student-reports@test.com',
      password: 'hashedpassword',
      role: 'estudiante',
    });

    // Generate tokens
    adminToken = generateToken({ id: adminUser.id, email: adminUser.email, role: adminUser.role });
    studentToken = generateToken({ id: studentUser.id, email: studentUser.email, role: studentUser.role });

    // Create test data
    course = await Course.create({
      titulo: 'Test Course',
      descripcion: 'Test Description',
      imagen_url: null,
      nivel: 'basico',
      tipo_contenido: 'texto',
      video_url: null,
      profesor_id: adminUser.id,
    });

    exercise = await Exercise.create({
      title: 'Test Exercise',
      description: 'Test Description',
      type: 'multiple_choice',
      topic: 'aritmetica',
      difficulty: 'facil',
      points: 10,
      question: 'What is 2+2?',
      correctAnswer: '4',
      options: ['3', '4', '5', '6'],
      explanation: 'Basic addition',
      timeLimit: null,
      hints: null,
      createdBy: adminUser.id,
    });

    // Create enrollment
    await Enrollment.create({
      user_id: studentUser.id,
      course_id: course.id,
      estado: 'en_progreso',
      progreso: 50,
      enrolled_at: new Date(),
    });

    // Create exercise attempt
    await ExerciseAttempt.create({
      user_id: studentUser.id,
      exercise_id: exercise.id,
      respuesta: '4',
      es_correcto: true,
      puntos_obtenidos: 10,
      tiempo_usado: null,
      attempted_at: new Date(),
    });
  });

  afterAll(async () => {
    await sequelize.close();
  });

  beforeEach(() => {
    // Clear cache before each test
    cacheService.clear();
  });

  describe('GET /api/v1/reports/overview', () => {
    it('should return overview statistics for admin', async () => {
      const response = await request(app)
        .get('/api/v1/reports/overview')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('activeUsersLast7Days');
      expect(response.body.data).toHaveProperty('exercisesCompletedLastMonth');
      expect(response.body.data).toHaveProperty('averageCourseCompletionRate');
      expect(response.body.data).toHaveProperty('newRegistrationsPerWeek');
      expect(response.body.data).toHaveProperty('totalUsers');
      expect(response.body.data).toHaveProperty('totalCourses');
      expect(response.body.data).toHaveProperty('totalExercises');
      expect(response.body.cached).toBe(false);
    });

    it('should return cached data on second request', async () => {
      // First request
      await request(app)
        .get('/api/v1/reports/overview')
        .set('Authorization', `Bearer ${adminToken}`);

      // Second request should be cached
      const response = await request(app)
        .get('/api/v1/reports/overview')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.cached).toBe(true);
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app).get('/api/v1/reports/overview');

      expect(response.status).toBe(401);
    });

    it('should return 403 for non-admin users', async () => {
      const response = await request(app)
        .get('/api/v1/reports/overview')
        .set('Authorization', `Bearer ${studentToken}`);

      expect(response.status).toBe(403);
    });
  });

  describe('GET /api/v1/reports/students', () => {
    it('should return student reports for admin', async () => {
      const response = await request(app)
        .get('/api/v1/reports/students')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.pagination).toHaveProperty('page');
      expect(response.body.pagination).toHaveProperty('limit');
      expect(response.body.pagination).toHaveProperty('total');
      expect(response.body.pagination).toHaveProperty('totalPages');
    });

    it('should filter students by course', async () => {
      const response = await request(app)
        .get(`/api/v1/reports/students?courseId=${course.id}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    it('should sort students by specified field', async () => {
      const response = await request(app)
        .get('/api/v1/reports/students?sortBy=name&order=ASC')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    it('should paginate results', async () => {
      const response = await request(app)
        .get('/api/v1/reports/students?page=1&limit=10')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.pagination.page).toBe(1);
      expect(response.body.pagination.limit).toBe(10);
    });

    it('should return 400 for invalid page number', async () => {
      const response = await request(app)
        .get('/api/v1/reports/students?page=0')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should return 400 for invalid limit', async () => {
      const response = await request(app)
        .get('/api/v1/reports/students?limit=2000')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should return 400 for invalid sortBy field', async () => {
      const response = await request(app)
        .get('/api/v1/reports/students?sortBy=invalid')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should return 400 for invalid order', async () => {
      const response = await request(app)
        .get('/api/v1/reports/students?order=INVALID')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should return 403 for non-admin users', async () => {
      const response = await request(app)
        .get('/api/v1/reports/students')
        .set('Authorization', `Bearer ${studentToken}`);

      expect(response.status).toBe(403);
    });
  });

  describe('GET /api/v1/reports/courses', () => {
    it('should return course reports for admin', async () => {
      const response = await request(app)
        .get('/api/v1/reports/courses')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.pagination).toBeDefined();
    });

    it('should paginate course results', async () => {
      const response = await request(app)
        .get('/api/v1/reports/courses?page=1&limit=10')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.pagination.page).toBe(1);
      expect(response.body.pagination.limit).toBe(10);
    });

    it('should return 403 for non-admin users', async () => {
      const response = await request(app)
        .get('/api/v1/reports/courses')
        .set('Authorization', `Bearer ${studentToken}`);

      expect(response.status).toBe(403);
    });
  });

  describe('GET /api/v1/reports/exercises', () => {
    it('should return exercise reports for admin', async () => {
      const response = await request(app)
        .get('/api/v1/reports/exercises')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.pagination).toBeDefined();
    });

    it('should paginate exercise results', async () => {
      const response = await request(app)
        .get('/api/v1/reports/exercises?page=1&limit=10')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.pagination.page).toBe(1);
      expect(response.body.pagination.limit).toBe(10);
    });

    it('should return 403 for non-admin users', async () => {
      const response = await request(app)
        .get('/api/v1/reports/exercises')
        .set('Authorization', `Bearer ${studentToken}`);

      expect(response.status).toBe(403);
    });
  });

  describe('GET /api/v1/reports/export', () => {
    it('should export students report as CSV', async () => {
      const response = await request(app)
        .get('/api/v1/reports/export?type=students&format=csv')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.headers['content-type']).toContain('text/csv');
      expect(response.headers['content-disposition']).toContain('attachment');
      expect(response.text).toContain('# Report Type: students');
    });

    it('should export students report as JSON', async () => {
      const response = await request(app)
        .get('/api/v1/reports/export?type=students&format=json')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.headers['content-type']).toContain('application/json');
      expect(response.headers['content-disposition']).toContain('attachment');
      
      // Parse the response text as JSON
      const jsonData = JSON.parse(response.text);
      expect(jsonData).toHaveProperty('metadata');
      expect(jsonData).toHaveProperty('data');
    });

    it('should export courses report', async () => {
      const response = await request(app)
        .get('/api/v1/reports/export?type=courses&format=json')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
    });

    it('should export exercises report', async () => {
      const response = await request(app)
        .get('/api/v1/reports/export?type=exercises&format=json')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
    });

    it('should export overview report', async () => {
      const response = await request(app)
        .get('/api/v1/reports/export?type=overview&format=json')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
    });

    it('should return 400 without type parameter', async () => {
      const response = await request(app)
        .get('/api/v1/reports/export?format=csv')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should return 400 without format parameter', async () => {
      const response = await request(app)
        .get('/api/v1/reports/export?type=students')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should return 400 for invalid type', async () => {
      const response = await request(app)
        .get('/api/v1/reports/export?type=invalid&format=csv')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should return 400 for invalid format', async () => {
      const response = await request(app)
        .get('/api/v1/reports/export?type=students&format=xml')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should return 403 for non-admin users', async () => {
      const response = await request(app)
        .get('/api/v1/reports/export?type=students&format=csv')
        .set('Authorization', `Bearer ${studentToken}`);

      expect(response.status).toBe(403);
    });
  });
});
