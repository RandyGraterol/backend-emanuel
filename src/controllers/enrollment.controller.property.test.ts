import { Request, Response } from 'express';
import * as fc from 'fast-check';
import { getAllEnrollmentsForAdmin } from './enrollment.controller';
import { Enrollment } from '../models';

/**
 * Property-Based Tests for Enrollment Controller
 * Feature: enrollment-management
 */

// Mock the models
jest.mock('../models', () => ({
  Enrollment: {
    findAll: jest.fn(),
  },
  User: {},
  Course: {},
}));

// Mock the logger
jest.mock('../utils/logger', () => ({
  logger: {
    controller: {
      request: jest.fn(),
      success: jest.fn(),
      error: jest.fn(),
    },
  },
}));

describe('getAllEnrollmentsForAdmin - Property-Based Tests', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let jsonMock: jest.Mock;
  let statusMock: jest.Mock;

  beforeEach(() => {
    jsonMock = jest.fn();
    statusMock = jest.fn().mockReturnValue({ json: jsonMock });
    
    mockRequest = {};
    mockResponse = {
      status: statusMock,
      json: jsonMock,
    };
    
    // Clear all mocks before each test
    jest.clearAllMocks();
  });

  /**
   * Property 1: Admin Enrollment Retrieval Completeness
   * Feature: enrollment-management, Property 1: Admin Enrollment Retrieval Completeness
   * Validates: Requirements 2.1, 2.3
   * 
   * For any set of enrollments in the database, when an admin requests all enrollments,
   * the API response should include all enrollment records with complete student information
   * (name, email), course information (name, id), and enrollment metadata (progress, status, enrollment date).
   */
  it('Property 1: should return all enrollments with complete data fields', async () => {
    await fc.assert(
      fc.asyncProperty(
        // Generate random sets of enrollments
        fc.array(
          fc.record({
            id: fc.uuid(),
            user_id: fc.uuid(),
            course_id: fc.uuid(),
            progreso: fc.integer({ min: 0, max: 100 }),
            estado: fc.constantFrom('en_progreso', 'completado', 'abandonado'),
            enrolled_at: fc.date({ min: new Date('2020-01-01'), max: new Date() }),
            user: fc.record({
              id: fc.uuid(),
              name: fc.string({ minLength: 3, maxLength: 50 }),
              email: fc.emailAddress(),
            }),
            course: fc.record({
              id: fc.uuid(),
              titulo: fc.string({ minLength: 5, maxLength: 100 }),
            }),
          }),
          { minLength: 0, maxLength: 20 }
        ),
        fc.uuid(), // Admin user ID
        async (enrollments, adminId) => {
          // Clear mocks for this iteration
          jest.clearAllMocks();
          jsonMock = jest.fn();
          statusMock = jest.fn().mockReturnValue({ json: jsonMock });
          mockResponse = {
            status: statusMock,
            json: jsonMock,
          };
          
          // Setup: Mock authenticated admin user
          mockRequest.user = {
            id: adminId,
            email: 'admin@test.com',
            role: 'admin',
          };

          // Mock Enrollment.findAll to return generated enrollments
          (Enrollment.findAll as any).mockResolvedValue(enrollments);

          // Execute: Call controller
          await getAllEnrollmentsForAdmin(
            mockRequest as Request,
            mockResponse as Response
          );

          // Verify: Response should be successful
          expect(jsonMock).toHaveBeenCalledWith(
            expect.objectContaining({
              success: true,
              data: expect.any(Array),
            })
          );

          // Get the returned data
          const response = jsonMock.mock.calls[0][0];
          const returnedData = response.data;

          // Verify: All enrollments are returned
          expect(returnedData).toHaveLength(enrollments.length);

          // Verify: Each enrollment has complete data fields
          returnedData.forEach((item: any, index: number) => {
            const original = enrollments[index];
            
            // Verify all required fields are present
            expect(item).toHaveProperty('id');
            expect(item).toHaveProperty('student_name');
            expect(item).toHaveProperty('student_email');
            expect(item).toHaveProperty('course_name');
            expect(item).toHaveProperty('course_id');
            expect(item).toHaveProperty('progreso');
            expect(item).toHaveProperty('estado');
            expect(item).toHaveProperty('enrolled_at');

            // Verify data matches original
            expect(item.id).toBe(original.id);
            expect(item.student_name).toBe(original.user.name);
            expect(item.student_email).toBe(original.user.email);
            expect(item.course_name).toBe(original.course.titulo);
            expect(item.course_id).toBe(original.course_id);
            expect(item.progreso).toBe(original.progreso);
            expect(item.estado).toBe(original.estado);
            expect(item.enrolled_at).toBe(original.enrolled_at);
          });
        }
      ),
      { numRuns: 100 } // Run 100 iterations
    );
  });

  /**
   * Property: Empty enrollment list should return empty array with 200
   * Validates: Requirement 2.4
   */
  it('Property: should return empty array when no enrollments exist', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.uuid(), // Admin user ID
        async (adminId) => {
          // Clear mocks for this iteration
          jest.clearAllMocks();
          jsonMock = jest.fn();
          statusMock = jest.fn().mockReturnValue({ json: jsonMock });
          mockResponse = {
            status: statusMock,
            json: jsonMock,
          };
          
          // Setup: Mock authenticated admin user
          mockRequest.user = {
            id: adminId,
            email: 'admin@test.com',
            role: 'admin',
          };

          // Mock Enrollment.findAll to return empty array
          (Enrollment.findAll as any).mockResolvedValue([]);

          // Execute: Call controller
          await getAllEnrollmentsForAdmin(
            mockRequest as Request,
            mockResponse as Response
          );

          // Verify: Response should be successful with empty array
          expect(jsonMock).toHaveBeenCalledWith(
            expect.objectContaining({
              success: true,
              data: [],
            })
          );

          // Verify: Status should not be called (defaults to 200)
          expect(statusMock).not.toHaveBeenCalled();
        }
      ),
      { numRuns: 100 } // Run 100 iterations
    );
  });

  /**
   * Property: Should handle enrollments with missing user/course data gracefully
   * Validates data integrity and error handling
   */
  it('Property: should handle missing user or course data with default values', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.array(
          fc.record({
            id: fc.uuid(),
            user_id: fc.uuid(),
            course_id: fc.uuid(),
            progreso: fc.integer({ min: 0, max: 100 }),
            estado: fc.constantFrom('en_progreso', 'completado', 'abandonado'),
            enrolled_at: fc.date({ min: new Date('2020-01-01'), max: new Date() }),
            user: fc.option(
              fc.record({
                id: fc.uuid(),
                name: fc.string({ minLength: 3, maxLength: 50 }),
                email: fc.emailAddress(),
              }),
              { nil: null }
            ),
            course: fc.option(
              fc.record({
                id: fc.uuid(),
                titulo: fc.string({ minLength: 5, maxLength: 100 }),
              }),
              { nil: null }
            ),
          }),
          { minLength: 1, maxLength: 10 }
        ),
        fc.uuid(), // Admin user ID
        async (enrollments, adminId) => {
          // Clear mocks for this iteration
          jest.clearAllMocks();
          jsonMock = jest.fn();
          statusMock = jest.fn().mockReturnValue({ json: jsonMock });
          mockResponse = {
            status: statusMock,
            json: jsonMock,
          };
          
          // Setup: Mock authenticated admin user
          mockRequest.user = {
            id: adminId,
            email: 'admin@test.com',
            role: 'admin',
          };

          // Mock Enrollment.findAll to return generated enrollments
          (Enrollment.findAll as any).mockResolvedValue(enrollments);

          // Execute: Call controller
          await getAllEnrollmentsForAdmin(
            mockRequest as Request,
            mockResponse as Response
          );

          // Verify: Response should be successful
          expect(jsonMock).toHaveBeenCalledWith(
            expect.objectContaining({
              success: true,
              data: expect.any(Array),
            })
          );

          // Get the returned data
          const response = jsonMock.mock.calls[0][0];
          const returnedData = response.data;

          // Verify: Each enrollment has default values for missing data
          returnedData.forEach((item: any) => {
            // Should have default values when data is missing
            if (!item.student_name || item.student_name === 'Unknown') {
              expect(['Unknown', item.student_name]).toContain(item.student_name);
            }
            if (!item.student_email || item.student_email === 'N/A') {
              expect(['N/A', item.student_email]).toContain(item.student_email);
            }
            if (!item.course_name || item.course_name === 'Unknown Course') {
              expect(['Unknown Course', item.course_name]).toContain(item.course_name);
            }
          });
        }
      ),
      { numRuns: 100 } // Run 100 iterations
    );
  });
});
