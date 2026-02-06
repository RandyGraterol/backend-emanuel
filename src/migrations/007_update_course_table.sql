-- Migration: Update Course Table
-- Description: Ensures courses table supports auto-fetched YouTube thumbnails
-- Date: 2026-01-14
-- Requirements: 4.3

-- Note: The imagen_url column already exists and allows NULL values
-- This migration adds indexes to optimize queries for courses with video content

-- Create index on video_url for filtering courses with video content
CREATE INDEX IF NOT EXISTS idx_courses_video_url ON courses(video_url);

-- Create index on tipo_contenido for filtering by content type
CREATE INDEX IF NOT EXISTS idx_courses_tipo_contenido ON courses(tipo_contenido);

-- The imagen_url column will be populated automatically when:
-- 1. A teacher enters a YouTube URL in video_url
-- 2. The MediaFetcherService extracts the video ID
-- 3. The thumbnail URL is fetched and stored in imagen_url
-- 4. If fetch fails, manual upload is used as fallback
