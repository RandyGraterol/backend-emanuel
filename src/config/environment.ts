import dotenv from 'dotenv';
import path from 'path';

// Cargar variables de entorno
dotenv.config();

export interface Config {
  env: string;
  port: number;
  database: {
    path: string;
    logging: boolean;
  };
  jwt: {
    secret: string;
    expiresIn: string | number;
  };
  cors: {
    origin: string;
  };
  rateLimit: {
    windowMs: number;
    max: number;
  };
}

export const config: Config = {
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '3000', 10),
  database: {
    path: process.env.DATABASE_PATH || path.join(__dirname, '../../database/mathlearn.db'),
    logging: process.env.DB_LOGGING === 'true' // Desactivado por defecto, activar con DB_LOGGING=true
  },
  jwt: {
    secret: process.env.JWT_SECRET || '',
    expiresIn: process.env.JWT_EXPIRES_IN || '24h'
  },
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173'
  },
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10),
    max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10)
  }
};

/**
 * Valida que todas las variables de entorno requeridas estén definidas
 * @throws Error si falta alguna variable requerida
 */
export function validateConfig(): void {
  const required: (keyof typeof process.env)[] = ['JWT_SECRET'];
  const missing = required.filter(key => !process.env[key]);

  if (missing.length > 0) {
    throw new Error(
      `❌ Missing required environment variables: ${missing.join(', ')}\n` +
      `Please check your .env file and ensure all required variables are set.\n` +
      `See .env.example for reference.`
    );
  }

  // Validar que JWT_SECRET tenga longitud mínima
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.length < 32) {
    throw new Error(
      `❌ JWT_SECRET must be at least 32 characters long for security.\n` +
      `Current length: ${process.env.JWT_SECRET.length}`
    );
  }

  console.log('✅ Environment configuration validated successfully');
}
