import { Request, Response } from 'express';
import { getAllEnrollmentsForAdmin } from './enrollment.controller';
import { Enrollment } from '../models';

/**
 * Unit Tests for Enrollment Controller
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

describe('getAllEnrollmentsForAdmin - Unit Tests', () => {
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
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  /**
   * Test: Empty enrollment list returns 200 with empty array
   * Requirement: 2.4
   */
  it('should return 200 with empty array when no enrollments exist', async () => {
    // Setup
    mockRequest.user = {
      id: 'admin-123',
      email: 'admin@test.com',
      role: 'admin',
    };

    (Enrollment.findAll as any).mockResolvedValue([]);

    // Execute
    await getAllEnrollmentsForAdmin(
      mockRequest as Request,
      mockResponse as Response
    );

    // Verify
    expect(jsonMock).toHaveBeenCalledWith({
      success: true,
      data: [],
    });
    expect(statusMock).not.toHaveBeenCalled(); // Defaults to 200
  });

  /**
   * Test: Database error handling
   * Requirement: 2.4
   */
  it('should return 500 when database error occurs', async () => {
    // Setup
    mockRequest.user = {
      id: 'admin-123',
      email: 'admin@test.com',
      role: 'admin',
    };

    const dbError = new Error('Database connection failed');
    (Enrollment.findAll as any).mockRejectedValue(dbError);

    // Execute
    await getAllEnrollmentsForAdmin(
      mockRequest as Request,
      mockResponse as Response
    );

    // Verify
    expect(statusMock).toHaveBeenCalledWith(500);
    expect(jsonMock).toHaveBeenCalledWith({
      success: false,
      error: {
        message: 'Error fetching enrollments',
        code: 'FETCH_ENROLLMENTS_ERROR',
      },
    });
  });

  /**
   * Test: Response format structure
   * Requirement: 2.4
   */
  it('should return data in correct format structure', async () => {
    // Setup
    mockRequest.user = {
      id: 'admin-123',
      email: 'admin@test.com',
      role: 'admin',
    };

    const mockEnrollments = [
      {
        id: 'enrollment-1',
        user_id: 'user-1',
        course_id: 'course-1',
        progreso: 50,
        estado: 'en_progreso',
        enrolled_at: new Date('2024-01-15'),
        user: {
          id: 'user-1',
          name: 'John Doe',
          email: 'john@test.com',
        },
        course: {
          id: 'course-1',
          titulo: 'Math 101',
        },
      },
      {
        id: 'enrollment-2',
        user_id: 'user-2',
        course_id: 'course-2',
        progreso: 100,
        estado: 'completado',
        enrolled_at: new Date('2024-01-20'),
        user: {
          id: 'user-2',
          name: 'Jane Smith',
          email: 'jane@test.com',
        },
        course: {
          id: 'course-2',
          titulo: 'Physics 101',
        },
      },
    ];

    (Enrollment.findAll as any).mockResolvedValue(mockEnrollments);

    // Execute
    await getAllEnrollmentsForAdmin(
      mockRequest as Request,
      mockResponse as Response
    );

    // Verify
    expect(jsonMock).toHaveBeenCalledWith({
      success: true,
      data: [
        {
          id: 'enrollment-1',
          student_name: 'John Doe',
          student_email: 'john@test.com',
          course_name: 'Math 101',
          course_id: 'course-1',
          progreso: 50,
          estado: 'en_progreso',
          enrolled_at: mockEnrollments[0].enrolled_at,
        },
        {
          id: 'enrollment-2',
          student_name: 'Jane Smith',
          student_email: 'jane@test.com',
          course_name: 'Physics 101',
          course_id: 'course-2',
          progreso: 100,
          estado: 'completado',
          enrolled_at: mockEnrollments[1].enrolled_at,
        },
      ],
    });
  });

  /**
   * Test: Unauthenticated user returns 401
   * Requirement: 6.2
   */
  it('should return 401 when user is not authenticated', async () => {
    // Setup
    mockRequest.user = undefined;

    // Execute
    await getAllEnrollmentsForAdmin(
      mockRequest as Request,
      mockResponse as Response
    );

    // Verify
    expect(statusMock).toHaveBeenCalledWith(401);
    expect(jsonMock).toHaveBeenCalledWith({
      success: false,
      error: {
        message: 'User not authenticated',
        code: 'NOT_AUTHENTICATED',
      },
    });
    expect(Enrollment.findAll).not.toHaveBeenCalled();
  });

  /**
   * Test: Enrollments are ordered by enrolled_at DESC
   * Requirement: 2.1
   */
  it('should query enrollments ordered by enrolled_at descending', async () => {
    // Setup
    mockRequest.user = {
      id: 'admin-123',
      email: 'admin@test.com',
      role: 'admin',
    };

    (Enrollment.findAll as any).mockResolvedValue([]);

    // Execute
    await getAllEnrollmentsForAdmin(
      mockRequest as Request,
      mockResponse as Response
    );

    // Verify
    expect(Enrollment.findAll).toHaveBeenCalledWith(
      expect.objectContaining({
        order: [['enrolled_at', 'DESC']],
      })
    );
  });

  /**
   * Test: Includes User and Course associations
   * Requirement: 2.3
   */
  it('should include User and Course associations in query', async () => {
    // Setup
    mockRequest.user = {
      id: 'admin-123',
      email: 'admin@test.com',
      role: 'admin',
    };

    (Enrollment.findAll as any).mockResolvedValue([]);

    // Execute
    await getAllEnrollmentsForAdmin(
      mockRequest as Request,
      mockResponse as Response
    );

    // Verify
    expect(Enrollment.findAll).toHaveBeenCalledWith(
      expect.objectContaining({
        include: expect.arrayContaining([
          expect.objectContaining({
            as: 'user',
            attributes: ['id', 'name', 'email'],
          }),
          expect.objectContaining({
            as: 'course',
            attributes: ['id', 'titulo'],
          }),
        ]),
      })
    );
  });

  /**
   * Test: Handles missing user data gracefully
   * Requirement: 2.3
   */
  it('should use default values when user data is missing', async () => {
    // Setup
    mockRequest.user = {
      id: 'admin-123',
      email: 'admin@test.com',
      role: 'admin',
    };

    const mockEnrollments = [
      {
        id: 'enrollment-1',
        user_id: 'user-1',
        course_id: 'course-1',
        progreso: 50,
        estado: 'en_progreso',
        enrolled_at: new Date('2024-01-15'),
        user: null, // Missing user data
        course: {
          id: 'course-1',
          titulo: 'Math 101',
        },
      },
    ];

    (Enrollment.findAll as any).mockResolvedValue(mockEnrollments);

    // Execute
    await getAllEnrollmentsForAdmin(
      mockRequest as Request,
      mockResponse as Response
    );

    // Verify
    expect(jsonMock).toHaveBeenCalledWith({
      success: true,
      data: [
        expect.objectContaining({
          student_name: 'Unknown',
          student_email: 'N/A',
        }),
      ],
    });
  });

  /**
   * Test: Handles missing course data gracefully
   * Requirement: 2.3
   */
  it('should use default values when course data is missing', async () => {
    // Setup
    mockRequest.user = {
      id: 'admin-123',
      email: 'admin@test.com',
      role: 'admin',
    };

    const mockEnrollments = [
      {
        id: 'enrollment-1',
        user_id: 'user-1',
        course_id: 'course-1',
        progreso: 50,
        estado: 'en_progreso',
        enrolled_at: new Date('2024-01-15'),
        user: {
          id: 'user-1',
          name: 'John Doe',
          email: 'john@test.com',
        },
        course: null, // Missing course data
      },
    ];

    (Enrollment.findAll as any).mockResolvedValue(mockEnrollments);

    // Execute
    await getAllEnrollmentsForAdmin(
      mockRequest as Request,
      mockResponse as Response
    );

    // Verify
    expect(jsonMock).toHaveBeenCalledWith({
      success: true,
      data: [
        expect.objectContaining({
          course_name: 'Unknown Course',
        }),
      ],
    });
  });
});
