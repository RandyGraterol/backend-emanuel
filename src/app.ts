import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { config } from './config/environment';
import { errorHandler, notFoundHandler } from './middlewares/error.middleware';

// Importar rutas
import authRoutes from './routes/auth.routes';
import exerciseRoutes from './routes/exercise.routes';
import courseRoutes from './routes/course.routes';
import userRoutes from './routes/user.routes';
import enrollmentRoutes from './routes/enrollment.routes';
import progressRoutes from './routes/progress.routes';
import settingsRoutes from './routes/settings.routes';
import reportsRoutes from './routes/reports.routes';
import lessonContentRoutes from './routes/lessonContent.routes';
import analyticsRoutes from './routes/analytics.routes';
import achievementRoutes from './routes/achievement.routes';

/**
 * Crear y configurar la aplicación Express
 */
export function createApp(): Application {
  const app = express();

  // ============================================
  // Middlewares globales
  // ============================================

  // Helmet para headers de seguridad
  app.use(helmet());



  app.use(cors())
  // Body parser
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Rate limiting
  const limiter = rateLimit({
    windowMs: config.rateLimit.windowMs,
    max: config.rateLimit.max,
    message: {
      success: false,
      error: {
        message: 'Too many requests, please try again later',
        code: 'RATE_LIMIT_EXCEEDED',
        timestamp: new Date().toISOString(),
      },
    },
  });
  app.use(limiter);

  // ============================================
  // Health check
  // ============================================

  app.get('/api/v1/health', (_req, res) => {
    res.json({
      success: true,
      data: {
        status: 'ok',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: config.env,
      },
    });
  });

  app.get('/backendemanuel/api/v1/health', (_req, res) => {
    res.json({
      success: true,
      data: {
        status: 'ok',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: config.env,
      },
    });
  });

  // ============================================
  // Rutas de la API
  // ============================================
  
  // Rutas estándar
  app.use('/api/v1/auth', authRoutes);
  app.use('/api/v1/exercises', exerciseRoutes);
  app.use('/api/v1/courses', courseRoutes);
  app.use('/api/v1/users', userRoutes);
  app.use('/api/v1/enrollments', enrollmentRoutes);
  app.use('/api/v1/progress', progressRoutes);
  app.use('/api/v1/settings', settingsRoutes);
  app.use('/api/v1/reports', reportsRoutes);
  app.use('/api/v1/lessons', lessonContentRoutes);
  app.use('/api/v1/analytics', analyticsRoutes);
  app.use('/api/v1/achievements', achievementRoutes);

  // Rutas con prefijo de proxy de LiteSpeed (para producción)
  app.use('/backendemanuel/api/v1/auth', authRoutes);
  app.use('/backendemanuel/api/v1/exercises', exerciseRoutes);
  app.use('/backendemanuel/api/v1/courses', courseRoutes);
  app.use('/backendemanuel/api/v1/users', userRoutes);
  app.use('/backendemanuel/api/v1/enrollments', enrollmentRoutes);
  app.use('/backendemanuel/api/v1/progress', progressRoutes);
  app.use('/backendemanuel/api/v1/settings', settingsRoutes);
  app.use('/backendemanuel/api/v1/reports', reportsRoutes);
  app.use('/backendemanuel/api/v1/lessons', lessonContentRoutes);
  app.use('/backendemanuel/api/v1/analytics', analyticsRoutes);
  app.use('/backendemanuel/api/v1/achievements', achievementRoutes);

  // ============================================
  // Manejo de errores
  // ============================================

  // Ruta no encontrada
  app.use(notFoundHandler);

  // Error handler global
  app.use(errorHandler);

  return app;
}
