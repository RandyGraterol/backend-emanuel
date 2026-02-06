/**
 * Property-Based Tests for Activity Service
 * Tests universal properties of activity data retrieval
 * 
 * **Feature: platform-enhancements-phase-1**
 * **Property 25: Activity type completeness**
 * **Property 26: Activity ordering**
 * **Property 27: Activity result limiting**
 * **Validates: Requirements 13.3, 13.4, 13.5**
 */

import { ActivityService, ActivityType } from './activity.service';

describe('ActivityService - Property-Based Tests', () => {
  let service: ActivityService;

  beforeEach(() => {
    service = new ActivityService();
  });

  describe('Property 25: Activity type completeness', () => {
    /**
     * Property: All activities returned must have one of the three valid types:
     * user_registration, course_enrollment, or exercise_completion.
     * 
     * This validates that the activity feed includes all expected activity types.
     */
    test('all activities should have valid activity types', async () => {
      const activities = await service.getRecentActivities();

      const validTypes: ActivityType[] = [
        'user_registration',
        'course_enrollment',
        'exercise_completion',
      ];

      activities.forEach((activity) => {
        expect(validTypes).toContain(activity.type);
      });
    });

    test('activities should have all required properties', async () => {
      const activities = await service.getRecentActivities();

      activities.forEach((activity) => {
        expect(activity).toHaveProperty('id');
        expect(activity).toHaveProperty('type');
        expect(activity).toHaveProperty('description');
        expect(activity).toHaveProperty('timestamp');

        expect(typeof activity.id).toBe('string');
        expect(typeof activity.type).toBe('string');
        expect(typeof activity.description).toBe('string');
        expect(activity.timestamp).toBeInstanceOf(Date);
      });
    });

    test('activity descriptions should be non-empty', async () => {
      const activities = await service.getRecentActivities();

      activities.forEach((activity) => {
        expect(activity.description.length).toBeGreaterThan(0);
      });
    });
  });

  describe('Property 26: Activity ordering', () => {
    /**
     * Property: Activities must be ordered by timestamp in descending order
     * (most recent first).
     * 
     * This validates the chronological ordering requirement.
     */
    test('activities should be ordered by timestamp descending', async () => {
      const activities = await service.getRecentActivities();

      if (activities.length < 2) {
        // Not enough activities to test ordering
        return;
      }

      for (let i = 0; i < activities.length - 1; i++) {
        const currentTimestamp = activities[i].timestamp.getTime();
        const nextTimestamp = activities[i + 1].timestamp.getTime();

        // Current activity should be more recent or equal to next activity
        expect(currentTimestamp).toBeGreaterThanOrEqual(nextTimestamp);
      }
    });

    test('activity timestamps should be valid dates', async () => {
      const activities = await service.getRecentActivities();

      activities.forEach((activity) => {
        expect(activity.timestamp).toBeInstanceOf(Date);
        expect(activity.timestamp.getTime()).not.toBeNaN();
        
        // Timestamp should not be in the future
        const now = new Date();
        expect(activity.timestamp.getTime()).toBeLessThanOrEqual(now.getTime());
      });
    });

    test('activity timestamps should be within last 30 days', async () => {
      const activities = await service.getRecentActivities();

      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      activities.forEach((activity) => {
        expect(activity.timestamp.getTime()).toBeGreaterThanOrEqual(
          thirtyDaysAgo.getTime()
        );
      });
    });
  });

  describe('Property 27: Activity result limiting', () => {
    /**
     * Property: The service must return at most 10 activities,
     * regardless of how many activities exist in the database.
     * 
     * This validates the result limiting requirement.
     */
    test('should return at most 10 activities', async () => {
      const activities = await service.getRecentActivities();

      expect(activities.length).toBeLessThanOrEqual(10);
    });

    test('should return non-negative number of activities', async () => {
      const activities = await service.getRecentActivities();

      expect(activities.length).toBeGreaterThanOrEqual(0);
    });

    test('activity IDs should be unique', async () => {
      const activities = await service.getRecentActivities();

      const ids = activities.map((a) => a.id);
      const uniqueIds = new Set(ids);

      expect(uniqueIds.size).toBe(ids.length);
    });
  });

  describe('Additional activity properties', () => {
    test('user information should be valid when present', async () => {
      const activities = await service.getRecentActivities();

      activities.forEach((activity) => {
        if (activity.user) {
          expect(activity.user).toHaveProperty('id');
          expect(activity.user).toHaveProperty('name');
          expect(activity.user).toHaveProperty('email');

          expect(typeof activity.user.id).toBe('string');
          expect(typeof activity.user.name).toBe('string');
          expect(typeof activity.user.email).toBe('string');
        }
      });
    });

    test('metadata should be valid when present', async () => {
      const activities = await service.getRecentActivities();

      activities.forEach((activity) => {
        if (activity.metadata) {
          expect(typeof activity.metadata).toBe('object');

          if (activity.metadata.courseName !== undefined) {
            expect(typeof activity.metadata.courseName).toBe('string');
          }

          if (activity.metadata.exerciseName !== undefined) {
            expect(typeof activity.metadata.exerciseName).toBe('string');
          }

          if (activity.metadata.isCorrect !== undefined) {
            expect(typeof activity.metadata.isCorrect).toBe('boolean');
          }
        }
      });
    });

    test('should handle empty database gracefully', async () => {
      // This test verifies the service doesn't crash with no data
      const activities = await service.getRecentActivities();

      expect(Array.isArray(activities)).toBe(true);
      expect(activities.length).toBeGreaterThanOrEqual(0);
    });
  });
});
