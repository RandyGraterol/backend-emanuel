-- Migration: Update ExerciseAttempt Table
-- Description: Adds timeSpentSeconds column to exercise_attempts table
-- Date: 2026-01-14
-- Requirements: 6.3

-- Add timeSpentSeconds column to track time spent on exercises
ALTER TABLE exercise_attempts ADD COLUMN timeSpentSeconds INTEGER DEFAULT 0;

-- Create index on timeSpentSeconds for analytics queries
CREATE INDEX IF NOT EXISTS idx_exercise_attempts_timeSpentSeconds ON exercise_attempts(timeSpentSeconds);
