/**
 * Reports Controller Property-Based Tests
 * Tests universal properties of the reports controller
 * 
 * Feature: admin-reports-settings
 * **Validates: Requirements 9.7, 14.1, 15.1**
 */

import * as fc from 'fast-check';
import request from 'supertest';
import { createApp } from '../app';
import { sequelize } from '../config/database';
import { User, Course, Enrollment } from '../models';
import { generateToken } from '../utils/jwt';
import { cacheService } from '../services/cache.service';

const app = createApp();

describe('Reports Controller Property Tests', () => {
  let adminToken: string;
  let studentToken: string;
  let adminUserId: string;

  beforeAll(async () => {
    await sequelize.sync({ force: true });

    // Create admin user
    const adminUser = await User.create({
      name: 'Admin User',
      email: 'admin-prop@test.com',
      password: 'hashedpassword',
      role: 'admin',
    });

    // Create student user
    const studentUser = await User.create({
      name: 'Student User',
      email: 'student-prop@test.com',
      password: 'hashedpassword',
      role: 'estudiante',
    });

    adminUserId = adminUser.id;
    adminToken = generateToken({ id: adminUser.id, email: adminUser.email, role: adminUser.role });
    studentToken = generateToken({ id: studentUser.id, email: studentUser.email, role: studentUser.role });
  });

  afterAll(async () => {
    await sequelize.close();
  });

  beforeEach(() => {
    cacheService.clear();
  });

  // Feature: admin-reports-settings, Property 16: Admin Authorization
  describe('Property 16: Admin Authorization', () => {
    /**
     * For any non-admin user attempting to access reports endpoints,
     * the API should return a 403 Forbidden error
     */
    it('should deny access to all reports endpoints for non-admin users', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.constantFrom(
            '/api/v1/reports/overview',
            '/api/v1/reports/students',
            '/api/v1/reports/courses',
            '/api/v1/reports/exercises'
          ),
          async (endpoint) => {
            const response = await request(app)
              .get(endpoint)
              .set('Authorization', `Bearer ${studentToken}`);

            expect(response.status).toBe(403);
          }
        ),
        { numRuns: 5 }
      );
    });

    it('should allow access to all reports endpoints for admin users', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.constantFrom(
            '/api/v1/reports/overview',
            '/api/v1/reports/students',
            '/api/v1/reports/courses',
            '/api/v1/reports/exercises'
          ),
          async (endpoint) => {
            const response = await request(app)
              .get(endpoint)
              .set('Authorization', `Bearer ${adminToken}`);

            expect(response.status).toBe(200);
          }
        ),
        { numRuns: 5 }
      );
    });

    it('should deny access to export endpoint for non-admin users', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.constantFrom('students', 'courses', 'exercises', 'overview'),
          fc.constantFrom('csv', 'json'),
          async (type, format) => {
            const response = await request(app)
              .get(`/api/v1/reports/export?type=${type}&format=${format}`)
              .set('Authorization', `Bearer ${studentToken}`);

            expect(response.status).toBe(403);
          }
        ),
        { numRuns: 5 }
      );
    });
  });

  // Feature: admin-reports-settings, Property 17: Pagination Correctness
  describe('Property 17: Pagination Correctness', () => {
    beforeAll(async () => {
      // Create test data for pagination
      const course = await Course.create({
        titulo: 'Test Course',
        descripcion: 'Test Description',
        imagen_url: null,
        nivel: 'basico',
        tipo_contenido: 'texto',
        video_url: null,
        profesor_id: adminUserId,
      });

      // Create multiple students
      for (let i = 0; i < 15; i++) {
        const student = await User.create({
          name: `Student ${i}`,
          email: `student-pagination-${i}@test.com`,
          password: 'hashedpassword',
          role: 'estudiante',
        });

        await Enrollment.create({
          user_id: student.id,
          course_id: course.id,
          estado: 'en_progreso',
          progreso: 50,
          enrolled_at: new Date(),
        });
      }
    });

    /**
     * For any report request with pagination parameters,
     * each page should contain at most the specified page size,
     * and all records should be accessible across pages
     */
    it('should paginate student reports correctly', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.integer({ min: 1, max: 3 }), // page
          fc.integer({ min: 5, max: 10 }), // limit
          async (page, limit) => {
            const response = await request(app)
              .get(`/api/v1/reports/students?page=${page}&limit=${limit}`)
              .set('Authorization', `Bearer ${adminToken}`);

            expect(response.status).toBe(200);
            expect(response.body.success).toBe(true);
            expect(response.body.pagination.page).toBe(page);
            expect(response.body.pagination.limit).toBe(limit);
            expect(response.body.data.length).toBeLessThanOrEqual(limit);

            // Verify total pages calculation
            const expectedTotalPages = Math.ceil(
              response.body.pagination.total / limit
            );
            expect(response.body.pagination.totalPages).toBe(expectedTotalPages);
          }
        ),
        { numRuns: 10 }
      );
    });

    it('should reject invalid pagination parameters', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.integer({ min: -10, max: 0 }), // invalid page
          async (invalidPage) => {
            const response = await request(app)
              .get(`/api/v1/reports/students?page=${invalidPage}&limit=10`)
              .set('Authorization', `Bearer ${adminToken}`);

            expect(response.status).toBe(400);
            expect(response.body.success).toBe(false);
          }
        ),
        { numRuns: 5 }
      );
    });

    it('should reject limit values outside valid range', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.constantFrom(0, -1, 1001, 2000), // invalid limits
          async (invalidLimit) => {
            const response = await request(app)
              .get(`/api/v1/reports/students?page=1&limit=${invalidLimit}`)
              .set('Authorization', `Bearer ${adminToken}`);

            expect(response.status).toBe(400);
            expect(response.body.success).toBe(false);
          }
        ),
        { numRuns: 5 }
      );
    });
  });

  // Feature: admin-reports-settings, Property 20: JSON Response Format
  describe('Property 20: JSON Response Format', () => {
    /**
     * For any reports endpoint response, the data should be valid JSON
     * with a consistent structure containing a success indicator,
     * data payload, and optional metadata
     */
    it('should return consistent JSON structure for all endpoints', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.constantFrom(
            '/api/v1/reports/overview',
            '/api/v1/reports/students',
            '/api/v1/reports/courses',
            '/api/v1/reports/exercises'
          ),
          async (endpoint) => {
            const response = await request(app)
              .get(endpoint)
              .set('Authorization', `Bearer ${adminToken}`);

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty('success');
            expect(response.body.success).toBe(true);
            expect(response.body).toHaveProperty('data');

            // Verify JSON is valid by checking it can be stringified
            expect(() => JSON.stringify(response.body)).not.toThrow();
          }
        ),
        { numRuns: 5 }
      );
    });

    it('should return consistent error JSON structure', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.constantFrom(
            '/api/v1/reports/students?page=0',
            '/api/v1/reports/students?limit=2000',
            '/api/v1/reports/students?sortBy=invalid',
            '/api/v1/reports/export?type=invalid&format=csv'
          ),
          async (endpoint) => {
            const response = await request(app)
              .get(endpoint)
              .set('Authorization', `Bearer ${adminToken}`);

            expect(response.status).toBeGreaterThanOrEqual(400);
            expect(response.body).toHaveProperty('success');
            expect(response.body.success).toBe(false);
            expect(response.body).toHaveProperty('message');

            // Verify JSON is valid
            expect(() => JSON.stringify(response.body)).not.toThrow();
          }
        ),
        { numRuns: 5 }
      );
    });

    it('should include pagination metadata for paginated endpoints', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.constantFrom(
            '/api/v1/reports/students',
            '/api/v1/reports/courses',
            '/api/v1/reports/exercises'
          ),
          async (endpoint) => {
            const response = await request(app)
              .get(endpoint)
              .set('Authorization', `Bearer ${adminToken}`);

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty('pagination');
            expect(response.body.pagination).toHaveProperty('page');
            expect(response.body.pagination).toHaveProperty('limit');
            expect(response.body.pagination).toHaveProperty('total');
            expect(response.body.pagination).toHaveProperty('totalPages');
          }
        ),
        { numRuns: 5 }
      );
    });

    it('should include cache indicator in response', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.constantFrom(
            '/api/v1/reports/overview',
            '/api/v1/reports/students',
            '/api/v1/reports/courses',
            '/api/v1/reports/exercises'
          ),
          async (endpoint) => {
            const response = await request(app)
              .get(endpoint)
              .set('Authorization', `Bearer ${adminToken}`);

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty('cached');
            expect(typeof response.body.cached).toBe('boolean');
          }
        ),
        { numRuns: 5 }
      );
    });
  });
});
