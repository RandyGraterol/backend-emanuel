import { Request, Response, NextFunction } from 'express';
import { verifyToken, JwtPayload } from '../utils/jwt';

// Extender el tipo Request de Express para incluir el usuario
declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

/**
 * Middleware de autenticación
 * Verifica que el usuario tenga un token JWT válido
 */
export function authenticate(req: Request, res: Response, next: NextFunction): void {
  try {
    // Extraer token del header Authorization
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      res.status(401).json({
        success: false,
        error: {
          message: 'No authorization token provided',
          code: 'NO_TOKEN',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // El formato esperado es: "Bearer <token>"
    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      res.status(401).json({
        success: false,
        error: {
          message: 'Invalid authorization format. Expected: Bearer <token>',
          code: 'INVALID_FORMAT',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    const token = parts[1];

    // Verificar y decodificar el token
    const decoded = verifyToken(token);

    // Agregar usuario al request
    req.user = decoded;

    next();
  } catch (error) {
    if (error instanceof Error) {
      res.status(401).json({
        success: false,
        error: {
          message: error.message,
          code: 'INVALID_TOKEN',
          timestamp: new Date().toISOString(),
        },
      });
    } else {
      res.status(401).json({
        success: false,
        error: {
          message: 'Authentication failed',
          code: 'AUTH_ERROR',
          timestamp: new Date().toISOString(),
        },
      });
    }
  }
}

/**
 * Middleware de autorización basada en roles
 * Verifica que el usuario tenga uno de los roles permitidos
 * @param roles Roles permitidos para acceder al recurso
 */
export function authorize(...roles: Array<'admin' | 'profesor' | 'estudiante'>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    // Verificar que el usuario esté autenticado
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: {
          message: 'Authentication required',
          code: 'NOT_AUTHENTICATED',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Verificar que el usuario tenga uno de los roles permitidos
    if (!roles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        error: {
          message: `Access denied. Required roles: ${roles.join(', ')}`,
          code: 'INSUFFICIENT_PERMISSIONS',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    next();
  };
}

/**
 * Middleware de autorización para administradores
 * Verifica que el usuario autenticado tenga rol de admin
 * Requirement: 6.1, 6.2, 6.3 - Admin authorization for enrollment management
 */
export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  // Verificar que el usuario esté autenticado
  if (!req.user) {
    res.status(401).json({
      success: false,
      error: {
        message: 'Authentication required',
        code: 'NOT_AUTHENTICATED',
        timestamp: new Date().toISOString(),
      },
    });
    return;
  }

  // Verificar que el usuario tenga rol de admin
  if (req.user.role !== 'admin') {
    res.status(403).json({
      success: false,
      error: {
        message: 'Admin access required',
        code: 'ADMIN_ACCESS_REQUIRED',
        timestamp: new Date().toISOString(),
      },
    });
    return;
  }

  next();
}
