/**
 * Types and Interfaces for Project Integrity Audit System
 * 
 * This file contains all type definitions for the audit system that analyzes
 * the MathLearn platform (backend + frontend) for integrity, functionality,
 * and production readiness.
 */

// ============================================
// Backend Analysis Types
// ============================================

export interface BackendAnalysis {
  controllers: ControllerInfo[];
  routes: RouteInfo[];
  models: ModelInfo[];
  middlewares: MiddlewareInfo[];
  endpoints: EndpointInfo[];
  completeness: number; // 0-100%
  gaps: Gap[];
}

export interface ControllerInfo {
  name: string;
  path: string;
  methods: string[];
  hasValidation: boolean;
  hasErrorHandling: boolean;
}

export interface RouteInfo {
  path: string;
  method: string;
  controller: string;
  middlewares: string[];
  isProtected: boolean;
}

export interface ModelInfo {
  name: string;
  path: string;
  hasValidations: boolean;
  hasRelations: boolean;
  relations: string[];
}

export interface MiddlewareInfo {
  name: string;
  path: string;
  isImplemented: boolean;
  isUsed: boolean;
}

export interface EndpointInfo {
  path: string;
  method: string;
  isImplemented: boolean;
  hasTests: boolean;
}

// ============================================
// Frontend Analysis Types
// ============================================

export interface FrontendAnalysis {
  components: ComponentInfo[];
  pages: PageInfo[];
  services: ServiceInfo[];
  contexts: ContextInfo[];
  routes: RouteConfig[];
  completeness: number; // 0-100%
  gaps: Gap[];
}

export interface ComponentInfo {
  name: string;
  path: string;
  isUsed: boolean;
  hasTests: boolean;
}

export interface PageInfo {
  name: string;
  path: string;
  route: string;
  isConfigured: boolean;
  usesAuth: boolean;
}

export interface ServiceInfo {
  name: string;
  path: string;
  endpoints: APICallInfo[];
}

export interface APICallInfo {
  method: string;
  endpoint: string;
  isConnected: boolean;
}

export interface ContextInfo {
  name: string;
  path: string;
  hasProvider: boolean;
  isUsed: boolean;
}

export interface RouteConfig {
  path: string;
  component: string;
  isProtected: boolean;
}

// ============================================
// Integration Analysis Types
// ============================================

export interface IntegrationAnalysis {
  connectedEndpoints: EndpointConnection[];
  disconnectedBackendEndpoints: string[];
  disconnectedFrontendCalls: string[];
  corsConfiguration: CORSConfig;
  envConfiguration: EnvConfig;
  authIntegration: AuthIntegration;
  integrationScore: number; // 0-100%
  gaps: Gap[];
}

export interface EndpointConnection {
  backendEndpoint: string;
  frontendService: string;
  isMatched: boolean;
}

export interface CORSConfig {
  isConfigured: boolean;
  allowedOrigins: string[];
  isCorrect: boolean;
}

export interface EnvConfig {
  backendEnv: Record<string, boolean>;
  frontendEnv: Record<string, boolean>;
  isConsistent: boolean;
}

export interface AuthIntegration {
  backendUsesJWT: boolean;
  frontendUsesJWT: boolean;
  isIntegrated: boolean;
}

// ============================================
// Quality Analysis Types
// ============================================

export interface QualityAnalysis {
  codeQuality: CodeQualityMetrics;
  testCoverage: TestCoverageMetrics;
  security: SecurityMetrics;
  overallQuality: number; // 0-100%
  gaps: Gap[];
}

export interface CodeQualityMetrics {
  typeScriptUsage: number; // % archivos con TS
  untypedFiles: string[];
  hasInterfaces: boolean;
  organizationScore: number; // 0-100%
  unusedDependencies: string[];
}

export interface TestCoverageMetrics {
  hasTestConfig: boolean;
  unitTestsCount: number;
  integrationTestsCount: number;
  coveragePercentage: number;
  criticalComponentsWithoutTests: string[];
  usesPropertyBasedTesting: boolean;
}

export interface SecurityMetrics {
  usesHelmet: boolean;
  usesRateLimiting: boolean;
  usesPasswordHashing: boolean;
  usesInputValidation: boolean;
  usesJWT: boolean;
  unprotectedEndpoints: string[];
  sensibleVarsInEnv: boolean;
  securityScore: number; // 0-100%
}

// ============================================
// Report Types
// ============================================

export interface AuditReport {
  summary: AuditSummary;
  backend: BackendAnalysis;
  frontend: FrontendAnalysis;
  integration: IntegrationAnalysis;
  quality: QualityAnalysis;
  actionPlan: ActionPlan;
  timestamp: string;
}

export interface AuditSummary {
  backendCompleteness: number; // 0-100%
  frontendCompleteness: number; // 0-100%
  integrationScore: number; // 0-100%
  testCoverage: number; // 0-100%
  productionReadiness: number; // 0-100%
  criticalGaps: number;
  totalGaps: number;
}

export interface ActionPlan {
  tasks: Task[];
  estimatedEffort: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  category: 'backend' | 'frontend' | 'integration' | 'testing' | 'security';
  priority: 'critical' | 'high' | 'medium' | 'low';
  complexity: 'low' | 'medium' | 'high';
  dependencies: string[];
  estimatedTime: string;
}

export interface Gap {
  type: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  description: string;
  location: string;
  recommendation: string;
}

// ============================================
// Analysis Result Types
// ============================================

export interface AnalysisResult {
  projectName: string;
  projectPath: string;
  analysisDate: string;
  backend: BackendAnalysis;
  frontend: FrontendAnalysis;
  integration: IntegrationAnalysis;
  quality: QualityAnalysis;
  report: AuditReport;
}

// ============================================
// Configuration Types
// ============================================

export interface AuditConfig {
  projectRoot: string;
  backendPath: string;
  frontendPath: string;
  ignorePatterns: string[];
  minTestCoverage: number;
  minProductionReadiness: number;
}

// ============================================
// Helper Types
// ============================================

export type Severity = 'critical' | 'high' | 'medium' | 'low';
export type Priority = 'critical' | 'high' | 'medium' | 'low';
export type Complexity = 'low' | 'medium' | 'high';
export type Category = 'backend' | 'frontend' | 'integration' | 'testing' | 'security';
export type HTTPMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
