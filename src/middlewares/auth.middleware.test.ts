import * as fc from 'fast-check';
import { Request, Response } from 'express';
import { authenticate, authorize } from './auth.middleware';
import { generateToken } from '../utils/jwt';

describe('Authentication Middleware', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let nextFunction: jest.Mock;

  beforeEach(() => {
    mockRequest = {
      headers: {},
    };
    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    nextFunction = jest.fn();
  });

  /**
   * **Feature: backend-express-api, Property 2: JWT authentication requirement**
   * 
   * For any protected route access without a valid JWT token,
   * the system SHALL return 401 Unauthorized
   */
  test('Property 2: missing token returns 401', () => {
    // Sin header Authorization
    authenticate(mockRequest as Request, mockResponse as Response, nextFunction);

    expect(mockResponse.status).toHaveBeenCalledWith(401);
    expect(mockResponse.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: false,
        error: expect.objectContaining({
          code: 'NO_TOKEN',
        }),
      })
    );
    expect(nextFunction).not.toHaveBeenCalled();
  });

  test('Property 2: invalid token format returns 401', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 100 }),
        (invalidToken) => {
          mockRequest.headers = {
            authorization: invalidToken, // Sin "Bearer " prefix
          };

          authenticate(mockRequest as Request, mockResponse as Response, nextFunction);

          expect(mockResponse.status).toHaveBeenCalledWith(401);
          expect(nextFunction).not.toHaveBeenCalled();
        }
      ),
      { numRuns: 20 }
    );
  });

  test('Property 2: expired or invalid token returns 401', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 10, maxLength: 200 }),
        (randomString) => {
          mockRequest.headers = {
            authorization: `Bearer ${randomString}`,
          };

          authenticate(mockRequest as Request, mockResponse as Response, nextFunction);

          expect(mockResponse.status).toHaveBeenCalledWith(401);
          expect(nextFunction).not.toHaveBeenCalled();
        }
      ),
      { numRuns: 20 }
    );
  });

  test('Property 2: valid token allows access', () => {
    fc.assert(
      fc.property(
        fc.record({
          id: fc.uuid(),
          email: fc.emailAddress(),
          role: fc.constantFrom('admin' as const, 'profesor' as const, 'estudiante' as const),
        }),
        (userData) => {
          const token = generateToken(userData);
          mockRequest.headers = {
            authorization: `Bearer ${token}`,
          };

          // Reset mocks
          nextFunction.mockClear();
          (mockResponse.status as jest.Mock).mockClear();

          authenticate(mockRequest as Request, mockResponse as Response, nextFunction);

          expect(nextFunction).toHaveBeenCalled();
          expect(mockResponse.status).not.toHaveBeenCalled();
          expect(mockRequest.user).toBeDefined();
          expect(mockRequest.user?.id).toBe(userData.id);
          expect(mockRequest.user?.email).toBe(userData.email);
          expect(mockRequest.user?.role).toBe(userData.role);
        }
      ),
      { numRuns: 20 }
    );
  });
});

describe('Authorization Middleware', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let nextFunction: jest.Mock;

  beforeEach(() => {
    mockRequest = {};
    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    nextFunction = jest.fn();
  });

  /**
   * **Feature: backend-express-api, Property 3: Role-based authorization**
   * 
   * For any action requiring specific roles, users without the required role
   * SHALL receive 403 Forbidden
   */
  test('Property 3: user without required role receives 403', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('admin' as const, 'profesor' as const, 'estudiante' as const),
        fc.constantFrom('admin' as const, 'profesor' as const, 'estudiante' as const),
        (userRole, requiredRole) => {
          // Solo debe fallar si los roles son diferentes
          fc.pre(userRole !== requiredRole);

          mockRequest.user = {
            id: 'test-id',
            email: 'test@test.com',
            role: userRole,
          };

          // Reset mocks
          nextFunction.mockClear();
          (mockResponse.status as jest.Mock).mockClear();
          (mockResponse.json as jest.Mock).mockClear();

          const middleware = authorize(requiredRole);
          middleware(mockRequest as Request, mockResponse as Response, nextFunction);

          expect(mockResponse.status).toHaveBeenCalledWith(403);
          expect(mockResponse.json).toHaveBeenCalledWith(
            expect.objectContaining({
              success: false,
              error: expect.objectContaining({
                code: 'INSUFFICIENT_PERMISSIONS',
              }),
            })
          );
          expect(nextFunction).not.toHaveBeenCalled();
        }
      ),
      { numRuns: 20 }
    );
  });

  test('Property 3: user with required role is allowed', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('admin' as const, 'profesor' as const, 'estudiante' as const),
        (role) => {
          mockRequest.user = {
            id: 'test-id',
            email: 'test@test.com',
            role: role,
          };

          // Reset mocks
          nextFunction.mockClear();
          (mockResponse.status as jest.Mock).mockClear();

          const middleware = authorize(role);
          middleware(mockRequest as Request, mockResponse as Response, nextFunction);

          expect(nextFunction).toHaveBeenCalled();
          expect(mockResponse.status).not.toHaveBeenCalled();
        }
      ),
      { numRuns: 20 }
    );
  });

  test('Property 3: admin can access any role-protected route', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('admin' as const, 'profesor' as const, 'estudiante' as const),
        (requiredRole) => {
          mockRequest.user = {
            id: 'admin-id',
            email: 'admin@test.com',
            role: 'admin',
          };

          // Reset mocks
          nextFunction.mockClear();
          (mockResponse.status as jest.Mock).mockClear();

          const middleware = authorize(requiredRole, 'admin');
          middleware(mockRequest as Request, mockResponse as Response, nextFunction);

          expect(nextFunction).toHaveBeenCalled();
          expect(mockResponse.status).not.toHaveBeenCalled();
        }
      ),
      { numRuns: 20 }
    );
  });
});

describe('requireAdmin Middleware - Unit Tests', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let nextFunction: jest.Mock;

  beforeEach(() => {
    mockRequest = {};
    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    nextFunction = jest.fn();
  });

  /**
   * Edge Case: Missing user object
   * Requirements: 6.1, 6.2
   */
  test('should return 401 when user object is missing', () => {
    const { requireAdmin } = require('./auth.middleware');
    
    mockRequest.user = undefined;

    requireAdmin(mockRequest as Request, mockResponse as Response, nextFunction);

    expect(mockResponse.status).toHaveBeenCalledWith(401);
    expect(mockResponse.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: false,
        error: expect.objectContaining({
          message: 'Authentication required',
          code: 'NOT_AUTHENTICATED',
        }),
      })
    );
    expect(nextFunction).not.toHaveBeenCalled();
  });

  /**
   * Edge Case: User object is null
   * Requirements: 6.1, 6.2
   */
  test('should return 401 when user object is null', () => {
    const { requireAdmin } = require('./auth.middleware');
    
    mockRequest.user = null as any;

    requireAdmin(mockRequest as Request, mockResponse as Response, nextFunction);

    expect(mockResponse.status).toHaveBeenCalledWith(401);
    expect(mockResponse.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: false,
        error: expect.objectContaining({
          code: 'NOT_AUTHENTICATED',
        }),
      })
    );
    expect(nextFunction).not.toHaveBeenCalled();
  });

  /**
   * Edge Case: Missing role field
   * Requirements: 6.1, 6.2
   */
  test('should return 403 when user object has no role field', () => {
    const { requireAdmin } = require('./auth.middleware');
    
    mockRequest.user = {
      id: 'test-id',
      email: 'test@test.com',
    } as any;

    requireAdmin(mockRequest as Request, mockResponse as Response, nextFunction);

    expect(mockResponse.status).toHaveBeenCalledWith(403);
    expect(mockResponse.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: false,
        error: expect.objectContaining({
          message: 'Admin access required',
          code: 'ADMIN_ACCESS_REQUIRED',
        }),
      })
    );
    expect(nextFunction).not.toHaveBeenCalled();
  });

  /**
   * Edge Case: Various non-admin roles
   * Requirements: 6.1
   */
  test.each([
    'profesor',
    'estudiante',
    'guest',
    'moderator',
    'teacher',
    'student',
    'user',
    '',
  ])('should return 403 for non-admin role: %s', (role) => {
    const { requireAdmin } = require('./auth.middleware');
    
    mockRequest.user = {
      id: 'test-id',
      email: 'test@test.com',
      role: role as any,
    };

    requireAdmin(mockRequest as Request, mockResponse as Response, nextFunction);

    expect(mockResponse.status).toHaveBeenCalledWith(403);
    expect(mockResponse.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: false,
        error: expect.objectContaining({
          code: 'ADMIN_ACCESS_REQUIRED',
        }),
      })
    );
    expect(nextFunction).not.toHaveBeenCalled();
  });

  /**
   * Success Case: Admin user should pass
   * Requirements: 6.3
   */
  test('should call next() for admin user', () => {
    const { requireAdmin } = require('./auth.middleware');
    
    mockRequest.user = {
      id: 'admin-id',
      email: 'admin@test.com',
      role: 'admin',
    };

    requireAdmin(mockRequest as Request, mockResponse as Response, nextFunction);

    expect(nextFunction).toHaveBeenCalled();
    expect(mockResponse.status).not.toHaveBeenCalled();
    expect(mockResponse.json).not.toHaveBeenCalled();
  });

  /**
   * Edge Case: Role with different casing
   * Should be case-sensitive
   */
  test.each([
    'Admin',
    'ADMIN',
    'AdMiN',
  ])('should return 403 for role with different casing: %s', (role) => {
    const { requireAdmin } = require('./auth.middleware');
    
    mockRequest.user = {
      id: 'test-id',
      email: 'test@test.com',
      role: role as any,
    };

    requireAdmin(mockRequest as Request, mockResponse as Response, nextFunction);

    expect(mockResponse.status).toHaveBeenCalledWith(403);
    expect(nextFunction).not.toHaveBeenCalled();
  });
});
