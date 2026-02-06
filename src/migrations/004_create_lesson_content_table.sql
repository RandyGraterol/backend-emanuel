-- Migration: Create LessonContent Table
-- Description: Creates the lesson_content table for storing teacher-created lesson material
-- Date: 2026-01-14
-- Requirements: 3.2, 3.3, 3.4

-- Create lesson_content table
CREATE TABLE IF NOT EXISTS lesson_content (
  id TEXT PRIMARY KEY,
  lessonId TEXT NOT NULL,
  content TEXT NOT NULL,
  order_num INTEGER NOT NULL CHECK(order_num > 0),
  createdBy TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (lessonId) REFERENCES lessons(id) ON DELETE CASCADE,
  FOREIGN KEY (createdBy) REFERENCES users(id) ON DELETE CASCADE
);

-- Create unique constraint on (lessonId, order_num) to prevent duplicate ordering
CREATE UNIQUE INDEX IF NOT EXISTS idx_lesson_content_lesson_order ON lesson_content(lessonId, order_num);

-- Create index on lessonId for efficient queries
CREATE INDEX IF NOT EXISTS idx_lesson_content_lessonId ON lesson_content(lessonId);

-- Create index on createdBy for teacher queries
CREATE INDEX IF NOT EXISTS idx_lesson_content_createdBy ON lesson_content(createdBy);

-- Add trigger to update updated_at timestamp
CREATE TRIGGER IF NOT EXISTS update_lesson_content_timestamp 
AFTER UPDATE ON lesson_content
FOR EACH ROW
BEGIN
  UPDATE lesson_content SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;
