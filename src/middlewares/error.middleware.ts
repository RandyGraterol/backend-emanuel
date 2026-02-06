import { Request, Response, NextFunction } from 'express';
import { config } from '../config/environment';

/**
 * Middleware global de manejo de errores
 */
export function errorHandler(
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  // Log del error
  console.error('Error:', err);

  // Determinar código de estado
  const statusCode = err.statusCode || err.status || 500;

  // Preparar respuesta de error
  const errorResponse: any = {
    success: false,
    error: {
      message: err.message || 'Internal server error',
      code: err.code || 'INTERNAL_ERROR',
      timestamp: new Date().toISOString(),
    },
  };

  // En desarrollo, incluir stack trace
  if (config.env === 'development' && err.stack) {
    errorResponse.error.stack = err.stack;
  }

  res.status(statusCode).json(errorResponse);
}

/**
 * Middleware para rutas no encontradas
 */
export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    success: false,
    error: {
      message: `Route ${req.method} ${req.path} not found`,
      code: 'NOT_FOUND',
      timestamp: new Date().toISOString(),
    },
  });
}
