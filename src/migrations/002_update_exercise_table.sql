-- Migration: Update Exercise Table
-- Description: Adds difficulty enum, instructionText, and answerType columns to exercises table
-- Date: 2026-01-14
-- Requirements: 1.1, 1.2, 2.1

-- Add difficulty column (standardized to easy, medium, advanced)
-- Note: SQLite doesn't support ALTER COLUMN, so we'll add a new column
ALTER TABLE exercises ADD COLUMN difficulty_new TEXT CHECK(difficulty_new IN ('easy', 'medium', 'advanced'));

-- Add instructionText column for exercise guidance
ALTER TABLE exercises ADD COLUMN instructionText TEXT;

-- Add answerType column to specify expected answer format
ALTER TABLE exercises ADD COLUMN answerType TEXT CHECK(answerType IN ('numeric', 'alphanumeric', 'multiple-choice'));

-- Create index on new difficulty column for filtering
CREATE INDEX IF NOT EXISTS idx_exercises_difficulty_new ON exercises(difficulty_new);

-- Create index on answerType for potential filtering
CREATE INDEX IF NOT EXISTS idx_exercises_answerType ON exercises(answerType);
