/**
 * Backend Analyzer Module
 * 
 * Analyzes the backend structure including controllers, routes, models,
 * middlewares, and calculates completeness metrics.
 */

import * as path from 'path';
import {
  BackendAnalysis,
  ControllerInfo,
  RouteInfo,
  ModelInfo,
  MiddlewareInfo,
  EndpointInfo,
  Gap,
} from './types';
import { scanDirectory, readFile, extractExports } from './fileScanner';

/**
 * Analyze the complete backend structure
 * 
 * @param backendPath - Path to backend directory
 * @returns Complete backend analysis
 */
export async function analyzeBackend(backendPath: string): Promise<BackendAnalysis> {
  const srcPath = path.join(backendPath, 'src');

  const controllers = await analyzeControllers(path.join(srcPath, 'controllers'));
  const routes = await analyzeRoutes(path.join(srcPath, 'routes'));
  const models = await analyzeModels(path.join(srcPath, 'models'));
  const middlewares = await analyzeMiddlewares(path.join(srcPath, 'middlewares'));
  const endpoints = extractEndpoints(routes);

  const gaps: Gap[] = [];

  // Check for controllers without routes
  for (const controller of controllers) {
    const hasRoute = routes.some((route) =>
      route.controller.toLowerCase().includes(controller.name.toLowerCase().replace('controller', ''))
    );
    if (!hasRoute) {
      gaps.push({
        type: 'controller-without-route',
        severity: 'medium',
        description: `Controller ${controller.name} has no corresponding route`,
        location: controller.path,
        recommendation: `Create a route file that uses ${controller.name}`,
      });
    }
  }

  // Check for models without validations
  for (const model of models) {
    if (!model.hasValidations) {
      gaps.push({
        type: 'model-without-validations',
        severity: 'high',
        description: `Model ${model.name} has no validations defined`,
        location: model.path,
        recommendation: `Add validation rules to ${model.name} model`,
      });
    }
  }

  const completeness = calculateBackendCompleteness({
    controllers,
    routes,
    models,
    middlewares,
    endpoints,
    completeness: 0,
    gaps,
  });

  return {
    controllers,
    routes,
    models,
    middlewares,
    endpoints,
    completeness,
    gaps,
  };
}

/**
 * Analyze controllers in the backend
 * 
 * @param controllersPath - Path to controllers directory
 * @returns Array of controller information
 */
export async function analyzeControllers(
  controllersPath: string
): Promise<ControllerInfo[]> {
  const controllerFiles = await scanDirectory(controllersPath, /\.controller\.ts$/);
  const controllers: ControllerInfo[] = [];

  for (const filePath of controllerFiles) {
    const content = await readFile(filePath);
    const fileName = path.basename(filePath, '.ts');

    // Extract methods from controller class
    const methods = extractControllerMethods(content);

    // Check for validation
    const hasValidation = checkHasValidation(content);

    // Check for error handling
    const hasErrorHandling = checkHasErrorHandling(content);

    controllers.push({
      name: fileName,
      path: filePath,
      methods,
      hasValidation,
      hasErrorHandling,
    });
  }

  return controllers;
}

/**
 * Analyze routes in the backend
 * 
 * @param routesPath - Path to routes directory
 * @returns Array of route information
 */
export async function analyzeRoutes(routesPath: string): Promise<RouteInfo[]> {
  const routeFiles = await scanDirectory(routesPath, /\.routes\.ts$/);
  const routes: RouteInfo[] = [];

  for (const filePath of routeFiles) {
    const content = await readFile(filePath);

    // Extract route definitions
    const routeDefinitions = extractRouteDefinitions(content);
    routes.push(...routeDefinitions);
  }

  return routes;
}

/**
 * Analyze models in the backend
 * 
 * @param modelsPath - Path to models directory
 * @returns Array of model information
 */
export async function analyzeModels(modelsPath: string): Promise<ModelInfo[]> {
  const modelFiles = await scanDirectory(modelsPath, /\.ts$/);
  const models: ModelInfo[] = [];

  for (const filePath of modelFiles) {
    // Skip index.ts and test files
    if (filePath.includes('index.ts') || filePath.includes('.test.')) {
      continue;
    }

    const content = await readFile(filePath);
    const fileName = path.basename(filePath, '.ts');

    // Check for validations
    const hasValidations = checkModelHasValidations(content);

    // Check for relations
    const hasRelations = checkModelHasRelations(content);
    const relations = extractModelRelations(content);

    models.push({
      name: fileName,
      path: filePath,
      hasValidations,
      hasRelations,
      relations,
    });
  }

  return models;
}

/**
 * Analyze middlewares in the backend
 * 
 * @param middlewaresPath - Path to middlewares directory
 * @returns Array of middleware information
 */
export async function analyzeMiddlewares(
  middlewaresPath: string
): Promise<MiddlewareInfo[]> {
  const middlewareFiles = await scanDirectory(middlewaresPath, /\.middleware\.ts$/);
  const middlewares: MiddlewareInfo[] = [];

  for (const filePath of middlewareFiles) {
    const content = await readFile(filePath);
    const fileName = path.basename(filePath, '.ts');

    // Check if middleware is properly implemented
    const isImplemented = checkMiddlewareImplemented(content);

    // Check if middleware is exported
    const exports = extractExports(content);
    const isUsed = exports.length > 0;

    middlewares.push({
      name: fileName,
      path: filePath,
      isImplemented,
      isUsed,
    });
  }

  return middlewares;
}

/**
 * Extract endpoints from route information
 * 
 * @param routes - Array of route information
 * @returns Array of endpoint information
 */
export function extractEndpoints(routes: RouteInfo[]): EndpointInfo[] {
  return routes.map((route) => ({
    path: route.path,
    method: route.method,
    isImplemented: true, // If route exists, it's implemented
    hasTests: false, // Will be determined by test analysis
  }));
}

/**
 * Calculate backend completeness percentage
 * 
 * Formula:
 * Backend Completeness = (
 *   (controllers_with_validation / total_controllers) * 0.3 +
 *   (models_with_validations / total_models) * 0.3 +
 *   (endpoints_implemented / expected_endpoints) * 0.4
 * )
 * 
 * @param analysis - Backend analysis data
 * @returns Completeness percentage (0-100)
 */
export function calculateBackendCompleteness(analysis: BackendAnalysis): number {
  const { controllers, models, endpoints } = analysis;

  // Avoid division by zero
  if (controllers.length === 0 && models.length === 0 && endpoints.length === 0) {
    return 0;
  }

  let score = 0;

  // Controllers with validation (30%)
  if (controllers.length > 0) {
    const controllersWithValidation = controllers.filter((c) => c.hasValidation).length;
    score += (controllersWithValidation / controllers.length) * 30;
  }

  // Models with validations (30%)
  if (models.length > 0) {
    const modelsWithValidations = models.filter((m) => m.hasValidations).length;
    score += (modelsWithValidations / models.length) * 30;
  }

  // Endpoints implemented (40%)
  if (endpoints.length > 0) {
    const implementedEndpoints = endpoints.filter((e) => e.isImplemented).length;
    score += (implementedEndpoints / endpoints.length) * 40;
  }

  return Math.round(score);
}

// ============================================
// Helper Functions
// ============================================

/**
 * Extract controller methods from content
 */
function extractControllerMethods(content: string): string[] {
  const methods: string[] = [];

  // Match static async methods in controller class
  const methodRegex = /static\s+async\s+(\w+)\s*\(/g;
  let match;

  while ((match = methodRegex.exec(content)) !== null) {
    methods.push(match[1]);
  }

  return methods;
}

/**
 * Check if controller has validation logic
 */
function checkHasValidation(content: string): boolean {
  // Look for validation patterns
  return (
    content.includes('validate') ||
    content.includes('req.body') ||
    content.includes('status(400)') ||
    content.includes('MISSING_FIELDS') ||
    content.includes('INVALID_')
  );
}

/**
 * Check if controller has error handling
 */
function checkHasErrorHandling(content: string): boolean {
  return (
    content.includes('try') &&
    content.includes('catch') &&
    content.includes('status(500)')
  );
}

/**
 * Extract route definitions from route file content
 */
function extractRouteDefinitions(content: string): RouteInfo[] {
  const routes: RouteInfo[] = [];

  // Match router.METHOD(path, ...middlewares, controller.method)
  const routeRegex = /router\.(get|post|put|patch|delete)\s*\(\s*['"]([^'"]+)['"]\s*,\s*([^)]+)\)/gi;
  let match;

  while ((match = routeRegex.exec(content)) !== null) {
    const method = match[1].toUpperCase();
    const routePath = match[2];
    const handlers = match[3];

    // Extract controller name
    const controllerMatch = handlers.match(/(\w+Controller)\.(\w+)/);
    const controller = controllerMatch ? controllerMatch[1] : 'unknown';

    // Check for authentication middleware
    const isProtected = handlers.includes('authenticate') || handlers.includes('auth');

    // Extract middleware names
    const middlewares: string[] = [];
    if (handlers.includes('authenticate')) middlewares.push('authenticate');
    if (handlers.includes('authorize')) middlewares.push('authorize');

    routes.push({
      path: routePath,
      method,
      controller,
      middlewares,
      isProtected,
    });
  }

  return routes;
}

/**
 * Check if model has validations
 */
function checkModelHasValidations(content: string): boolean {
  return content.includes('validate:') || content.includes('allowNull:');
}

/**
 * Check if model has relations
 */
function checkModelHasRelations(content: string): boolean {
  return (
    content.includes('hasMany') ||
    content.includes('belongsTo') ||
    content.includes('hasOne') ||
    content.includes('belongsToMany')
  );
}

/**
 * Extract model relations
 */
function extractModelRelations(content: string): string[] {
  const relations: string[] = [];

  // Match relation definitions
  const relationRegex = /\.(hasMany|belongsTo|hasOne|belongsToMany)\s*\(\s*(\w+)/g;
  let match;

  while ((match = relationRegex.exec(content)) !== null) {
    relations.push(match[2]);
  }

  return relations;
}

/**
 * Check if middleware is properly implemented
 */
function checkMiddlewareImplemented(content: string): boolean {
  // Check for middleware function signature
  return (
    (content.includes('Request') && content.includes('Response')) ||
    content.includes('NextFunction') ||
    content.includes('(req, res, next)')
  );
}
