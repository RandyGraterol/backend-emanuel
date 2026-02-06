-- Migration: Create Achievement Table
-- Description: Creates the achievements table for storing achievement definitions
-- Date: 2026-01-14
-- Requirements: 15.1, 15.2

-- Create achievements table
CREATE TABLE IF NOT EXISTS achievements (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  criteriaType TEXT NOT NULL CHECK(criteriaType IN ('completion_count', 'accuracy', 'speed', 'streak')),
  criteriaThreshold REAL NOT NULL CHECK(criteriaThreshold > 0),
  criteriaDifficulty TEXT CHECK(criteriaDifficulty IN ('easy', 'medium', 'advanced')),
  iconUrl TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Create index on criteriaType for efficient queries
CREATE INDEX IF NOT EXISTS idx_achievements_criteriaType ON achievements(criteriaType);

-- Create index on criteriaDifficulty for filtering
CREATE INDEX IF NOT EXISTS idx_achievements_criteriaDifficulty ON achievements(criteriaDifficulty);

-- Create composite index for criteria evaluation
CREATE INDEX IF NOT EXISTS idx_achievements_criteria ON achievements(criteriaType, criteriaDifficulty);
