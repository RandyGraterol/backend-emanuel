/**
 * Unit Tests for Backend Analyzer
 */

import {
  analyzeControllers,
  analyzeRoutes,
  analyzeModels,
  analyzeMiddlewares,
  extractEndpoints,
  calculateBackendCompleteness,
} from './backendAnalyzer';
import { BackendAnalysis, RouteInfo } from './types';
import * as fs from 'fs/promises';
import * as path from 'path';

describe('Backend Analyzer - Unit Tests', () => {
  const testDir = path.join(__dirname, 'test-backend-analyzer');

  beforeAll(async () => {
    // Create test directory structure
    await fs.mkdir(testDir, { recursive: true });
    await fs.mkdir(path.join(testDir, 'controllers'), { recursive: true });
    await fs.mkdir(path.join(testDir, 'routes'), { recursive: true });
    await fs.mkdir(path.join(testDir, 'models'), { recursive: true });
    await fs.mkdir(path.join(testDir, 'middlewares'), { recursive: true });
  });

  afterAll(async () => {
    // Cleanup test directory
    await fs.rm(testDir, { recursive: true, force: true });
  });

  describe('analyzeControllers', () => {
    it('should analyze controller files', async () => {
      const controllerContent = `
        export class AuthController {
          static async login(req: Request, res: Response): Promise<void> {
            try {
              if (!req.body.email) {
                res.status(400).json({ error: 'MISSING_FIELDS' });
                return;
              }
              res.status(200).json({ success: true });
            } catch (error) {
              res.status(500).json({ error: 'SERVER_ERROR' });
            }
          }

          static async register(req: Request, res: Response): Promise<void> {
            try {
              res.status(201).json({ success: true });
            } catch (error) {
              res.status(500).json({ error: 'SERVER_ERROR' });
            }
          }
        }
      `;

      await fs.writeFile(
        path.join(testDir, 'controllers', 'auth.controller.ts'),
        controllerContent
      );

      const controllers = await analyzeControllers(path.join(testDir, 'controllers'));

      expect(controllers.length).toBe(1);
      expect(controllers[0].name).toBe('auth.controller');
      expect(controllers[0].methods).toContain('login');
      expect(controllers[0].methods).toContain('register');
      expect(controllers[0].hasValidation).toBe(true);
      expect(controllers[0].hasErrorHandling).toBe(true);
    });

    it('should detect controllers without validation', async () => {
      const controllerContent = `
        export class SimpleController {
          static async getData(req: Request, res: Response): Promise<void> {
            res.status(200).json({ data: [] });
          }
        }
      `;

      await fs.writeFile(
        path.join(testDir, 'controllers', 'simple.controller.ts'),
        controllerContent
      );

      const controllers = await analyzeControllers(path.join(testDir, 'controllers'));

      const simpleController = controllers.find((c) => c.name === 'simple.controller');
      expect(simpleController).toBeDefined();
      expect(simpleController?.hasValidation).toBe(false);
    });

    it('should detect controllers without error handling', async () => {
      const controllerContent = `
        export class NoErrorController {
          static async getData(req: Request, res: Response): Promise<void> {
            if (!req.body.id) {
              res.status(400).json({ error: 'MISSING_ID' });
              return;
            }
            res.status(200).json({ data: [] });
          }
        }
      `;

      await fs.writeFile(
        path.join(testDir, 'controllers', 'noerror.controller.ts'),
        controllerContent
      );

      const controllers = await analyzeControllers(path.join(testDir, 'controllers'));

      const noErrorController = controllers.find((c) => c.name === 'noerror.controller');
      expect(noErrorController).toBeDefined();
      expect(noErrorController?.hasErrorHandling).toBe(false);
    });
  });

  describe('analyzeRoutes', () => {
    it('should analyze route files', async () => {
      const routeContent = `
        import { Router } from 'express';
        import { AuthController } from '../controllers/auth.controller';
        import { authenticate } from '../middlewares/auth.middleware';

        const router = Router();

        router.post('/login', AuthController.login);
        router.post('/register', AuthController.register);
        router.get('/profile', authenticate, AuthController.getProfile);

        export default router;
      `;

      await fs.writeFile(path.join(testDir, 'routes', 'auth.routes.ts'), routeContent);

      const routes = await analyzeRoutes(path.join(testDir, 'routes'));

      expect(routes.length).toBeGreaterThanOrEqual(3);

      const loginRoute = routes.find((r) => r.path === '/login');
      expect(loginRoute).toBeDefined();
      expect(loginRoute?.method).toBe('POST');
      expect(loginRoute?.controller).toBe('AuthController');

      const profileRoute = routes.find((r) => r.path === '/profile');
      expect(profileRoute).toBeDefined();
      expect(profileRoute?.isProtected).toBe(true);
    });

    it('should detect protected routes', async () => {
      const routeContent = `
        import { Router } from 'express';
        import { UserController } from '../controllers/user.controller';
        import { authenticate } from '../middlewares/auth.middleware';

        const router = Router();

        router.get('/users', authenticate, UserController.getAll);
        router.get('/public', UserController.getPublic);

        export default router;
      `;

      await fs.writeFile(path.join(testDir, 'routes', 'user.routes.ts'), routeContent);

      const routes = await analyzeRoutes(path.join(testDir, 'routes'));

      const protectedRoute = routes.find((r) => r.path === '/users');
      const publicRoute = routes.find((r) => r.path === '/public');

      expect(protectedRoute?.isProtected).toBe(true);
      expect(publicRoute?.isProtected).toBe(false);
    });
  });

  describe('analyzeModels', () => {
    it('should analyze model files', async () => {
      const modelContent = `
        import { DataTypes, Model } from 'sequelize';
        import { sequelize } from '../config/database';

        class User extends Model {
          public id!: string;
          public email!: string;
          public name!: string;
        }

        User.init(
          {
            id: {
              type: DataTypes.UUID,
              primaryKey: true,
            },
            email: {
              type: DataTypes.STRING,
              allowNull: false,
              validate: {
                isEmail: true,
              },
            },
            name: {
              type: DataTypes.STRING,
              allowNull: false,
            },
          },
          { sequelize }
        );

        export default User;
      `;

      await fs.writeFile(path.join(testDir, 'models', 'User.ts'), modelContent);

      const models = await analyzeModels(path.join(testDir, 'models'));

      expect(models.length).toBe(1);
      expect(models[0].name).toBe('User');
      expect(models[0].hasValidations).toBe(true);
    });

    it('should detect models with relations', async () => {
      const modelContent = `
        import { DataTypes, Model } from 'sequelize';
        import { sequelize } from '../config/database';

        class Course extends Model {}

        Course.init({
          id: { type: DataTypes.UUID, primaryKey: true },
          title: { type: DataTypes.STRING, allowNull: false },
        }, { sequelize });

        Course.hasMany(Lesson);
        Course.belongsTo(User);

        export default Course;
      `;

      await fs.writeFile(path.join(testDir, 'models', 'Course.ts'), modelContent);

      const models = await analyzeModels(path.join(testDir, 'models'));

      const courseModel = models.find((m) => m.name === 'Course');
      expect(courseModel).toBeDefined();
      expect(courseModel?.hasRelations).toBe(true);
      expect(courseModel?.relations).toContain('Lesson');
      expect(courseModel?.relations).toContain('User');
    });

    it('should skip index.ts and test files', async () => {
      await fs.writeFile(path.join(testDir, 'models', 'index.ts'), 'export * from "./User";');
      await fs.writeFile(path.join(testDir, 'models', 'User.test.ts'), 'describe("User", () => {});');

      const models = await analyzeModels(path.join(testDir, 'models'));

      expect(models.every((m) => !m.path.includes('index.ts'))).toBe(true);
      expect(models.every((m) => !m.path.includes('.test.'))).toBe(true);
    });
  });

  describe('analyzeMiddlewares', () => {
    it('should analyze middleware files', async () => {
      const middlewareContent = `
        import { Request, Response, NextFunction } from 'express';

        export function authenticate(req: Request, res: Response, next: NextFunction) {
          const token = req.headers.authorization;
          if (!token) {
            res.status(401).json({ error: 'NO_TOKEN' });
            return;
          }
          next();
        }
      `;

      await fs.writeFile(
        path.join(testDir, 'middlewares', 'auth.middleware.ts'),
        middlewareContent
      );

      const middlewares = await analyzeMiddlewares(path.join(testDir, 'middlewares'));

      expect(middlewares.length).toBe(1);
      expect(middlewares[0].name).toBe('auth.middleware');
      expect(middlewares[0].isImplemented).toBe(true);
      expect(middlewares[0].isUsed).toBe(true);
    });
  });

  describe('extractEndpoints', () => {
    it('should extract endpoints from routes', () => {
      const routes: RouteInfo[] = [
        {
          path: '/api/users',
          method: 'GET',
          controller: 'UserController',
          middlewares: [],
          isProtected: false,
        },
        {
          path: '/api/users/:id',
          method: 'GET',
          controller: 'UserController',
          middlewares: [],
          isProtected: false,
        },
        {
          path: '/api/users',
          method: 'POST',
          controller: 'UserController',
          middlewares: ['authenticate'],
          isProtected: true,
        },
      ];

      const endpoints = extractEndpoints(routes);

      expect(endpoints.length).toBe(3);
      expect(endpoints[0].path).toBe('/api/users');
      expect(endpoints[0].method).toBe('GET');
      expect(endpoints[0].isImplemented).toBe(true);
    });
  });

  describe('calculateBackendCompleteness', () => {
    it('should calculate 100% for complete backend', () => {
      const analysis: BackendAnalysis = {
        controllers: [
          {
            name: 'auth.controller',
            path: '/path',
            methods: ['login'],
            hasValidation: true,
            hasErrorHandling: true,
          },
        ],
        routes: [],
        models: [
          {
            name: 'User',
            path: '/path',
            hasValidations: true,
            hasRelations: false,
            relations: [],
          },
        ],
        middlewares: [],
        endpoints: [
          {
            path: '/api/login',
            method: 'POST',
            isImplemented: true,
            hasTests: false,
          },
        ],
        completeness: 0,
        gaps: [],
      };

      const completeness = calculateBackendCompleteness(analysis);

      expect(completeness).toBe(100);
    });

    it('should calculate 0% for empty backend', () => {
      const analysis: BackendAnalysis = {
        controllers: [],
        routes: [],
        models: [],
        middlewares: [],
        endpoints: [],
        completeness: 0,
        gaps: [],
      };

      const completeness = calculateBackendCompleteness(analysis);

      expect(completeness).toBe(0);
    });

    it('should calculate partial completeness', () => {
      const analysis: BackendAnalysis = {
        controllers: [
          {
            name: 'controller1',
            path: '/path',
            methods: [],
            hasValidation: true,
            hasErrorHandling: true,
          },
          {
            name: 'controller2',
            path: '/path',
            methods: [],
            hasValidation: false,
            hasErrorHandling: true,
          },
        ],
        routes: [],
        models: [
          {
            name: 'Model1',
            path: '/path',
            hasValidations: true,
            hasRelations: false,
            relations: [],
          },
          {
            name: 'Model2',
            path: '/path',
            hasValidations: false,
            hasRelations: false,
            relations: [],
          },
        ],
        middlewares: [],
        endpoints: [
          {
            path: '/endpoint1',
            method: 'GET',
            isImplemented: true,
            hasTests: false,
          },
        ],
        completeness: 0,
        gaps: [],
      };

      const completeness = calculateBackendCompleteness(analysis);

      // 50% controllers with validation (1/2) * 30 = 15
      // 50% models with validations (1/2) * 30 = 15
      // 100% endpoints implemented (1/1) * 40 = 40
      // Total = 70
      expect(completeness).toBe(70);
    });

    it('should return value between 0 and 100', () => {
      const analysis: BackendAnalysis = {
        controllers: [
          {
            name: 'test',
            path: '/path',
            methods: [],
            hasValidation: false,
            hasErrorHandling: false,
          },
        ],
        routes: [],
        models: [],
        middlewares: [],
        endpoints: [],
        completeness: 0,
        gaps: [],
      };

      const completeness = calculateBackendCompleteness(analysis);

      expect(completeness).toBeGreaterThanOrEqual(0);
      expect(completeness).toBeLessThanOrEqual(100);
    });
  });
});
