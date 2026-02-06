import { Request, Response, NextFunction } from 'express';
import * as fc from 'fast-check';
import { requireAdmin } from './auth.middleware';

/**
 * Property-Based Tests for Admin Authorization Middleware
 * Feature: enrollment-management
 */

describe('requireAdmin middleware - Property-Based Tests', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockNext: NextFunction;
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
    mockNext = jest.fn();
  });

  /**
   * Property 2: Non-Admin Authorization Rejection
   * Feature: enrollment-management, Property 2: Non-Admin Authorization Rejection
   * Validates: Requirements 2.2, 6.1
   * 
   * For any non-admin user (authenticated but without admin role), 
   * when they attempt to access the admin endpoint, 
   * the authorization middleware should return a 403 Forbidden response.
   */
  it('Property 2: should reject all non-admin authenticated users with 403', () => {
    fc.assert(
      fc.property(
        // Generate random non-admin roles
        fc.constantFrom('profesor', 'estudiante', 'guest', 'moderator', 'teacher', 'student'),
        fc.string({ minLength: 1, maxLength: 50 }), // userId
        fc.string({ minLength: 3, maxLength: 50 }), // email
        (role, userId, email) => {
          // Setup: Create authenticated user with non-admin role
          mockRequest.user = {
            id: userId,
            email: email,
            role: role as any,
          };

          // Execute: Call requireAdmin middleware
          requireAdmin(
            mockRequest as Request,
            mockResponse as Response,
            mockNext
          );

          // Verify: Should return 403 Forbidden
          expect(statusMock).toHaveBeenCalledWith(403);
          expect(jsonMock).toHaveBeenCalledWith(
            expect.objectContaining({
              success: false,
              error: expect.objectContaining({
                message: 'Admin access required',
                code: 'ADMIN_ACCESS_REQUIRED',
              }),
            })
          );
          
          // Verify: next() should NOT be called
          expect(mockNext).not.toHaveBeenCalled();
        }
      ),
      { numRuns: 100 } // Run 100 iterations
    );
  });

  /**
   * Property 3: Unauthenticated User Rejection
   * Feature: enrollment-management, Property 3: Unauthenticated User Rejection
   * Validates: Requirements 6.2
   * 
   * For any request without a valid authentication token,
   * the authorization middleware should return a 401 Unauthorized response.
   */
  it('Property 3: should reject all unauthenticated requests with 401', () => {
    fc.assert(
      fc.property(
        // Generate various unauthenticated states
        fc.constantFrom(
          undefined,
          null,
          {} as any, // Empty user object
        ),
        (userState) => {
          // Setup: Set user to unauthenticated state
          mockRequest.user = userState;

          // Execute: Call requireAdmin middleware
          requireAdmin(
            mockRequest as Request,
            mockResponse as Response,
            mockNext
          );

          // Verify: Should return 401 Unauthorized
          expect(statusMock).toHaveBeenCalledWith(401);
          expect(jsonMock).toHaveBeenCalledWith(
            expect.objectContaining({
              success: false,
              error: expect.objectContaining({
                message: 'Authentication required',
                code: 'NOT_AUTHENTICATED',
              }),
            })
          );
          
          // Verify: next() should NOT be called
          expect(mockNext).not.toHaveBeenCalled();
        }
      ),
      { numRuns: 100 } // Run 100 iterations
    );
  });

  /**
   * Additional property: Admin users should always pass
   * Verifies that legitimate admin users are not blocked
   */
  it('Property: should allow all authenticated admin users to proceed', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 50 }), // userId
        fc.string({ minLength: 3, maxLength: 50 }), // email
        (userId, email) => {
          // Setup: Create authenticated admin user
          mockRequest.user = {
            id: userId,
            email: email,
            role: 'admin',
          };

          // Execute: Call requireAdmin middleware
          requireAdmin(
            mockRequest as Request,
            mockResponse as Response,
            mockNext
          );

          // Verify: Should call next() without errors
          expect(mockNext).toHaveBeenCalled();
          expect(statusMock).not.toHaveBeenCalled();
          expect(jsonMock).not.toHaveBeenCalled();
        }
      ),
      { numRuns: 100 } // Run 100 iterations
    );
  });
});
