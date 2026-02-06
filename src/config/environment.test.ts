import * as fc from 'fast-check';
import { validateConfig } from './environment';

describe('Environment Configuration', () => {
  // Guardar variables de entorno originales
  const originalEnv = process.env;

  beforeEach(() => {
    // Resetear process.env antes de cada test
    jest.resetModules();
    process.env = { ...originalEnv };
  });

  afterAll(() => {
    // Restaurar variables de entorno originales
    process.env = originalEnv;
  });

  /**
   * **Feature: backend-express-api, Property 26: Environment variable validation**
   * 
   * For any application startup, if required environment variables (JWT_SECRET) are missing,
   * the system SHALL fail to start with a clear error message
   */
  test('Property 26: missing required environment variables should throw error', () => {
    fc.assert(
      fc.property(
        fc.record({
          PORT: fc.option(fc.integer({ min: 1000, max: 65535 }).map(String), { nil: undefined }),
          NODE_ENV: fc.option(fc.constantFrom('development', 'production', 'test'), { nil: undefined }),
          DATABASE_PATH: fc.option(fc.string(), { nil: undefined }),
        }),
        (envVars) => {
          // Configurar environment sin JWT_SECRET
          process.env = { ...envVars };
          delete process.env.JWT_SECRET;

          // Debe lanzar error
          expect(() => validateConfig()).toThrow(/Missing required environment variables.*JWT_SECRET/);
        }
      ),
      { numRuns: 100 }
    );
  });

  test('Property 26: JWT_SECRET too short should throw error', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 31 }),
        (shortSecret) => {
          process.env.JWT_SECRET = shortSecret;

          // Debe lanzar error por longitud insuficiente
          expect(() => validateConfig()).toThrow(/JWT_SECRET must be at least 32 characters long/);
        }
      ),
      { numRuns: 100 }
    );
  });

  test('Property 26: valid JWT_SECRET should not throw error', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 32, maxLength: 128 }),
        (validSecret) => {
          process.env.JWT_SECRET = validSecret;

          // No debe lanzar error
          expect(() => validateConfig()).not.toThrow();
        }
      ),
      { numRuns: 100 }
    );
  });

  test('Property 26: all required variables present should validate successfully', () => {
    fc.assert(
      fc.property(
        fc.record({
          JWT_SECRET: fc.string({ minLength: 32, maxLength: 128 }),
          PORT: fc.option(fc.integer({ min: 1000, max: 65535 }).map(String), { nil: undefined }),
          NODE_ENV: fc.option(fc.constantFrom('development', 'production', 'test'), { nil: undefined }),
        }),
        (envVars) => {
          process.env = { ...envVars };

          // No debe lanzar error cuando todas las variables requeridas están presentes
          expect(() => validateConfig()).not.toThrow();
        }
      ),
      { numRuns: 100 }
    );
  });
});
