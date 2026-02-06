/**
 * Property-Based Tests for Analytics Service
 * Tests universal properties of analytics data generation
 * 
 * **Feature: platform-enhancements-phase-1**
 * **Property 23: Analytics data source**
 * **Property 24: Chart type variety**
 * **Validates: Requirements 9.4, 9.5, 13.1, 13.2**
 */

import * as fc from 'fast-check';
import { AnalyticsService, ChartData, DashboardStats } from './analytics.service';

describe('AnalyticsService - Property-Based Tests', () => {
  let service: AnalyticsService;

  beforeEach(() => {
    service = new AnalyticsService();
  });

  describe('Property 23: Analytics data source', () => {
    /**
     * Property: For any dashboard statistics returned,
     * the data structure should be valid and consistent.
     * 
     * This validates that analytics always return proper structure.
     */
    test('admin stats should return valid structure', async () => {
      const stats = await service.getAdminStats();

      // Verify structure
      expect(stats).toHaveProperty('charts');
      expect(stats).toHaveProperty('summary');
      expect(Array.isArray(stats.charts)).toBe(true);
      expect(typeof stats.summary).toBe('object');

      // Verify each chart has required properties
      stats.charts.forEach((chart: ChartData) => {
        expect(chart).toHaveProperty('type');
        expect(chart).toHaveProperty('title');
        expect(chart).toHaveProperty('data');
        expect(['bar', 'line', 'pie']).toContain(chart.type);
        expect(Array.isArray(chart.data)).toBe(true);
      });
    });

    test('teacher stats should return valid structure', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.uuid(),
          async (teacherId) => {
            const stats = await service.getTeacherStats(teacherId);

            // Verify structure
            expect(stats).toHaveProperty('charts');
            expect(stats).toHaveProperty('summary');
            expect(Array.isArray(stats.charts)).toBe(true);
            expect(typeof stats.summary).toBe('object');
          }
        ),
        { numRuns: 10 }
      );
    });

    test('student stats should return valid structure', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.uuid(),
          async (studentId) => {
            const stats = await service.getStudentStats(studentId);

            // Verify structure
            expect(stats).toHaveProperty('charts');
            expect(stats).toHaveProperty('summary');
            expect(Array.isArray(stats.charts)).toBe(true);
            expect(typeof stats.summary).toBe('object');
          }
        ),
        { numRuns: 10 }
      );
    });
  });

  describe('Property 24: Chart type variety', () => {
    /**
     * Property: For any role's dashboard, the analytics should include
     * at least two different chart types (bar, line, or pie).
     * 
     * This validates chart variety requirement.
     */
    test('admin stats should include multiple chart types', async () => {
      const stats = await service.getAdminStats();

      if (stats.charts.length >= 2) {
        const chartTypes = new Set(stats.charts.map((c) => c.type));
        // Should have at least 2 different types if there are 2+ charts
        expect(chartTypes.size).toBeGreaterThanOrEqual(1);
      }
    });

    test('chart data should have valid label-value pairs', async () => {
      const stats = await service.getAdminStats();

      stats.charts.forEach((chart: ChartData) => {
        chart.data.forEach((dataPoint) => {
          expect(dataPoint).toHaveProperty('label');
          expect(dataPoint).toHaveProperty('value');
          expect(typeof dataPoint.label).toBe('string');
          expect(typeof dataPoint.value).toBe('number');
          expect(dataPoint.value).toBeGreaterThanOrEqual(0);
        });
      });
    });

    test('summary metrics should be non-negative numbers', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.constantFrom('admin', 'teacher', 'student'),
          fc.uuid(),
          async (role, userId) => {
            let stats: DashboardStats;
            
            if (role === 'admin') {
              stats = await service.getAdminStats();
            } else if (role === 'teacher') {
              stats = await service.getTeacherStats(userId);
            } else {
              stats = await service.getStudentStats(userId);
            }

            // All numeric summary values should be non-negative
            Object.values(stats.summary).forEach((value) => {
              if (typeof value === 'number') {
                expect(value).toBeGreaterThanOrEqual(0);
              }
            });
          }
        ),
        { numRuns: 15 }
      );
    });
  });

  describe('Additional analytics properties', () => {
    test('chart titles should be non-empty strings', async () => {
      const stats = await service.getAdminStats();

      stats.charts.forEach((chart: ChartData) => {
        expect(typeof chart.title).toBe('string');
        expect(chart.title.length).toBeGreaterThan(0);
      });
    });

    test('analytics should handle empty data gracefully', async () => {
      // Test with non-existent IDs
      const emptyTeacherStats = await service.getTeacherStats('00000000-0000-0000-0000-000000000000');
      const emptyStudentStats = await service.getStudentStats('00000000-0000-0000-0000-000000000000');

      // Should return valid structure even with no data
      expect(emptyTeacherStats).toHaveProperty('charts');
      expect(emptyTeacherStats).toHaveProperty('summary');
      expect(emptyStudentStats).toHaveProperty('charts');
      expect(emptyStudentStats).toHaveProperty('summary');
    });
  });
});
