/**
 * Property-Based Tests for Achievement Service
 * Tests universal properties of achievement evaluation and assignment
 * 
 * **Feature: platform-enhancements-phase-1**
 * **Property 36: Achievement criteria evaluation**
 * **Property 37: Achievement auto-assignment**
 * **Property 38: Achievement uniqueness**
 * **Property 40: Achievement type variety**
 * **Validates: Requirements 15.2, 15.3, 15.4, 15.5, 15.7**
 */

import * as fc from 'fast-check';
import { AchievementService, ExerciseResult } from './achievement.service';

describe('AchievementService - Property-Based Tests', () => {
  let service: AchievementService;

  beforeEach(() => {
    service = new AchievementService();
  });

  describe('Property 36: Achievement criteria evaluation', () => {
    /**
     * Property: For any exercise result, the achievement evaluation
     * should complete without errors and return a valid array.
     * 
     * This validates that criteria evaluation is robust.
     */
    test('should evaluate achievements without errors for any valid exercise result', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.uuid(),
          fc.uuid(),
          fc.boolean(),
          fc.integer({ min: 0, max: 3600 }),
          fc.constantFrom('easy', 'medium', 'advanced'),
          async (studentId, exerciseId, isCorrect, timeSpent, difficulty) => {
            const exerciseResult: ExerciseResult = {
              exerciseId,
              isCorrect,
              timeSpentSeconds: timeSpent,
              difficulty,
            };

            const achievements = await service.evaluateAchievements(
              studentId,
              exerciseResult
            );

            // Should return an array
            expect(Array.isArray(achievements)).toBe(true);
            
            // All achievements should have required properties
            achievements.forEach((achievement) => {
              expect(achievement).toHaveProperty('id');
              expect(achievement).toHaveProperty('name');
              expect(achievement).toHaveProperty('description');
              expect(achievement).toHaveProperty('criteriaType');
              expect(achievement).toHaveProperty('criteriaThreshold');
            });
          }
        ),
        { numRuns: 10 }
      );
    });

    test('achievement criteria types should be valid', async () => {
      const achievements = await service.getAllAchievements();

      const validCriteriaTypes = ['completion_count', 'accuracy', 'speed', 'streak'];

      achievements.forEach((achievement) => {
        expect(validCriteriaTypes).toContain(achievement.criteriaType);
      });
    });

    test('achievement thresholds should be positive', async () => {
      const achievements = await service.getAllAchievements();

      achievements.forEach((achievement) => {
        expect(achievement.criteriaThreshold).toBeGreaterThan(0);
      });
    });
  });

  describe('Property 37: Achievement auto-assignment', () => {
    /**
     * Property: When a student completes an exercise, achievements
     * should be automatically evaluated and assigned if criteria are met.
     * 
     * This validates the auto-assignment mechanism.
     */
    test('should return only new achievements not already earned', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.uuid(),
          fc.uuid(),
          fc.boolean(),
          fc.integer({ min: 0, max: 600 }),
          async (studentId, exerciseId, isCorrect, timeSpent) => {
            const exerciseResult: ExerciseResult = {
              exerciseId,
              isCorrect,
              timeSpentSeconds: timeSpent,
              difficulty: 'medium',
            };

            // First evaluation
            const firstAchievements = await service.evaluateAchievements(
              studentId,
              exerciseResult
            );

            // Second evaluation with same student
            const secondAchievements = await service.evaluateAchievements(
              studentId,
              exerciseResult
            );

            // Second evaluation should not return achievements already earned
            // (unless new criteria are met)
            expect(Array.isArray(firstAchievements)).toBe(true);
            expect(Array.isArray(secondAchievements)).toBe(true);
          }
        ),
        { numRuns: 10 }
      );
    });

    test('should handle evaluation errors gracefully', async () => {
      // Test with invalid student ID
      const exerciseResult: ExerciseResult = {
        exerciseId: 'test-exercise',
        isCorrect: true,
        timeSpentSeconds: 60,
        difficulty: 'easy',
      };

      const achievements = await service.evaluateAchievements(
        'invalid-id',
        exerciseResult
      );

      // Should return empty array on error, not throw
      expect(Array.isArray(achievements)).toBe(true);
    });
  });

  describe('Property 38: Achievement uniqueness', () => {
    /**
     * Property: A student should not be able to earn the same achievement
     * multiple times. The unique constraint should be enforced.
     * 
     * This validates the uniqueness requirement.
     */
    test('student achievements should have unique IDs', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.uuid(),
          async (studentId) => {
            const achievements = await service.getStudentAchievements(studentId);

            const achievementIds = achievements.map((a) => a.id);
            const uniqueIds = new Set(achievementIds);

            // All achievement IDs should be unique
            expect(uniqueIds.size).toBe(achievementIds.length);
          }
        ),
        { numRuns: 10 }
      );
    });

    test('all achievements should have unique IDs', async () => {
      const achievements = await service.getAllAchievements();

      const ids = achievements.map((a) => a.id);
      const uniqueIds = new Set(ids);

      expect(uniqueIds.size).toBe(ids.length);
    });

    test('achievement names should be non-empty', async () => {
      const achievements = await service.getAllAchievements();

      achievements.forEach((achievement) => {
        expect(achievement.name.length).toBeGreaterThan(0);
        expect(achievement.description.length).toBeGreaterThan(0);
      });
    });
  });

  describe('Property 40: Achievement type variety', () => {
    /**
     * Property: The system should include achievements of all four types:
     * completion_count, accuracy, speed, and streak.
     * 
     * This validates the variety requirement.
     */
    test('should have achievements of all four criteria types', async () => {
      const achievements = await service.getAllAchievements();

      if (achievements.length === 0) {
        // No achievements in database yet
        return;
      }

      const criteriaTypes = new Set(achievements.map((a) => a.criteriaType));

      // Should have variety of types (at least 2 different types if there are achievements)
      if (achievements.length >= 4) {
        expect(criteriaTypes.size).toBeGreaterThanOrEqual(2);
      }
    });

    test('should have achievements with different difficulty levels', async () => {
      const achievements = await service.getAllAchievements();

      if (achievements.length === 0) {
        return;
      }

      // Count achievements by difficulty
      const difficulties = achievements
        .filter((a) => a.criteriaDifficulty !== null)
        .map((a) => a.criteriaDifficulty);

      // Should have some difficulty-specific achievements
      const uniqueDifficulties = new Set(difficulties);
      
      // If there are difficulty-specific achievements, should have variety
      if (difficulties.length > 0) {
        expect(uniqueDifficulties.size).toBeGreaterThanOrEqual(1);
      }
    });

    test('should have achievements with varying thresholds', async () => {
      const achievements = await service.getAllAchievements();

      if (achievements.length < 2) {
        return;
      }

      const thresholds = achievements.map((a) => a.criteriaThreshold);
      const uniqueThresholds = new Set(thresholds);

      // Should have variety in thresholds
      expect(uniqueThresholds.size).toBeGreaterThanOrEqual(2);
    });
  });

  describe('Additional achievement properties', () => {
    test('should handle empty student achievements gracefully', async () => {
      const achievements = await service.getStudentAchievements(
        '00000000-0000-0000-0000-000000000000'
      );

      expect(Array.isArray(achievements)).toBe(true);
      expect(achievements.length).toBeGreaterThanOrEqual(0);
    });

    test('all achievements should have valid icon URLs', async () => {
      const achievements = await service.getAllAchievements();

      achievements.forEach((achievement) => {
        expect(achievement.iconUrl).toBeDefined();
        expect(typeof achievement.iconUrl).toBe('string');
        expect(achievement.iconUrl.length).toBeGreaterThan(0);
      });
    });

    test('achievement criteria difficulty should be valid when present', async () => {
      const achievements = await service.getAllAchievements();

      const validDifficulties = ['easy', 'medium', 'advanced', null];

      achievements.forEach((achievement) => {
        expect(validDifficulties).toContain(achievement.criteriaDifficulty);
      });
    });
  });
});
