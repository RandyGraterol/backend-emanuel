-- Migration: Create StudentAchievement Table
-- Description: Creates the student_achievements table for tracking earned achievements
-- Date: 2026-01-14
-- Requirements: 15.5

-- Create student_achievements table
CREATE TABLE IF NOT EXISTS student_achievements (
  id TEXT PRIMARY KEY,
  studentId TEXT NOT NULL,
  achievementId TEXT NOT NULL,
  earnedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (studentId) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (achievementId) REFERENCES achievements(id) ON DELETE CASCADE
);

-- Create unique constraint on (studentId, achievementId) to prevent duplicate achievements
CREATE UNIQUE INDEX IF NOT EXISTS idx_student_achievements_unique ON student_achievements(studentId, achievementId);

-- Create index on studentId for efficient student queries
CREATE INDEX IF NOT EXISTS idx_student_achievements_studentId ON student_achievements(studentId);

-- Create index on achievementId for achievement queries
CREATE INDEX IF NOT EXISTS idx_student_achievements_achievementId ON student_achievements(achievementId);

-- Create index on earnedAt for chronological queries
CREATE INDEX IF NOT EXISTS idx_student_achievements_earnedAt ON student_achievements(earnedAt);
