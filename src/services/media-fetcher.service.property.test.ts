/**
 * Property-Based Tests for Media Fetcher Service
 * Tests universal properties of YouTube URL parsing and thumbnail fetching
 * 
 * **Feature: platform-enhancements-phase-1**
 * **Property 15: YouTube URL parsing**
 * **Validates: Requirements 4.1, 4.5**
 */

import * as fc from 'fast-check';
import { MediaFetcherService } from './media-fetcher.service';

describe('MediaFetcherService - Property-Based Tests', () => {
  let service: MediaFetcherService;

  beforeEach(() => {
    service = new MediaFetcherService();
  });

  describe('Property 15: YouTube URL parsing', () => {
    /**
     * Property: For any valid YouTube URL format (youtube.com/watch or youtu.be),
     * the Media_Fetcher should correctly extract the video identifier.
     * 
     * This property validates that the service can parse both standard and
     * shortened YouTube URL formats correctly.
     */
    test('should extract correct video ID from youtube.com/watch URLs', () => {
      fc.assert(
        fc.property(
          // Generate valid YouTube video IDs (11 characters, alphanumeric, dash, underscore)
          fc.array(
            fc.constantFrom(
              ...'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_-'.split('')
            ),
            { minLength: 11, maxLength: 11 }
          ).map(chars => chars.join('')),
          (videoId) => {
            // Test standard youtube.com/watch format
            const watchUrl = `https://www.youtube.com/watch?v=${videoId}`;
            const result = (service as any).extractVideoId(watchUrl);
            expect(result).toBe(videoId);
          }
        ),
        { numRuns: 100 }
      );
    });

    test('should extract correct video ID from youtu.be URLs', () => {
      fc.assert(
        fc.property(
          fc.array(
            fc.constantFrom(
              ...'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_-'.split('')
            ),
            { minLength: 11, maxLength: 11 }
          ).map(chars => chars.join('')),
          (videoId) => {
            // Test shortened youtu.be format
            const shortUrl = `https://youtu.be/${videoId}`;
            const result = (service as any).extractVideoId(shortUrl);
            expect(result).toBe(videoId);
          }
        ),
        { numRuns: 100 }
      );
    });

    test('should extract correct video ID from URLs with query parameters', () => {
      fc.assert(
        fc.property(
          fc.array(
            fc.constantFrom(
              ...'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_-'.split('')
            ),
            { minLength: 11, maxLength: 11 }
          ).map(chars => chars.join('')),
          fc.string({ minLength: 1, maxLength: 50 }), // Additional query params
          (videoId, extraParams) => {
            // Test URL with additional query parameters
            const urlWithParams = `https://www.youtube.com/watch?v=${videoId}&list=${extraParams}`;
            const result = (service as any).extractVideoId(urlWithParams);
            expect(result).toBe(videoId);
          }
        ),
        { numRuns: 100 }
      );
    });

    test('should return null for invalid YouTube URLs', () => {
      fc.assert(
        fc.property(
          fc.oneof(
            fc.constant(''),
            fc.constant('not-a-url'),
            fc.constant('https://example.com'),
            fc.constant('https://youtube.com/invalid'),
            fc.string({ minLength: 1, maxLength: 100 }).filter(s => 
              !s.includes('youtube.com/watch?v=') && !s.includes('youtu.be/')
            )
          ),
          (invalidUrl) => {
            const result = (service as any).extractVideoId(invalidUrl);
            expect(result).toBeNull();
          }
        ),
        { numRuns: 100 }
      );
    });

    test('should return null for URLs with invalid video ID length', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 1, maxLength: 20 }).filter(s => s.length !== 11),
          (invalidVideoId) => {
            const url = `https://www.youtube.com/watch?v=${invalidVideoId}`;
            const result = (service as any).extractVideoId(url);
            expect(result).toBeNull();
          }
        ),
        { numRuns: 100 }
      );
    });

    test('should handle null and undefined inputs gracefully', () => {
      fc.assert(
        fc.property(
          fc.constantFrom(null, undefined, ''),
          (invalidInput) => {
            const result = (service as any).extractVideoId(invalidInput as any);
            expect(result).toBeNull();
          }
        ),
        { numRuns: 50 }
      );
    });
  });

  describe('Property 16: Thumbnail URL retrieval', () => {
    /**
     * Property: For any valid YouTube video identifier, the Media_Fetcher
     * should return a valid thumbnail URL or null on failure.
     */
    test('should return valid thumbnail URL for valid YouTube URLs', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.array(
            fc.constantFrom(
              ...'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_-'.split('')
            ),
            { minLength: 11, maxLength: 11 }
          ).map(chars => chars.join('')),
          async (videoId) => {
            const url = `https://www.youtube.com/watch?v=${videoId}`;
            const thumbnailUrl = await service.fetchYouTubeThumbnail(url);
            
            // Should return a valid thumbnail URL
            expect(thumbnailUrl).not.toBeNull();
            expect(thumbnailUrl).toContain('img.youtube.com/vi');
            expect(thumbnailUrl).toContain(videoId);
          }
        ),
        { numRuns: 50 }
      );
    });

    test('should return null for invalid YouTube URLs', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.oneof(
            fc.constant(''),
            fc.constant('not-a-url'),
            fc.constant('https://example.com'),
            fc.string({ minLength: 1, maxLength: 100 }).filter(s => 
              !s.includes('youtube.com/watch?v=') && !s.includes('youtu.be/')
            )
          ),
          async (invalidUrl) => {
            const thumbnailUrl = await service.fetchYouTubeThumbnail(invalidUrl);
            expect(thumbnailUrl).toBeNull();
          }
        ),
        { numRuns: 50 }
      );
    });

    test('should construct thumbnail URL with correct format', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.array(
            fc.constantFrom(
              ...'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_-'.split('')
            ),
            { minLength: 11, maxLength: 11 }
          ).map(chars => chars.join('')),
          fc.constantFrom('youtube.com/watch', 'youtu.be'),
          async (videoId, urlType) => {
            const url = urlType === 'youtube.com/watch'
              ? `https://www.youtube.com/watch?v=${videoId}`
              : `https://youtu.be/${videoId}`;
            
            const thumbnailUrl = await service.fetchYouTubeThumbnail(url);
            
            if (thumbnailUrl) {
              // Verify thumbnail URL format
              expect(thumbnailUrl).toMatch(/^https:\/\/img\.youtube\.com\/vi\/[a-zA-Z0-9_-]{11}\/hqdefault\.jpg$/);
            }
          }
        ),
        { numRuns: 50 }
      );
    });
  });

  describe('Additional Media Fetcher Properties', () => {
    /**
     * Property: For any YouTube URL, extracting the video ID should be idempotent
     * (calling it multiple times should return the same result)
     */
    test('should return consistent video ID for multiple extractions', () => {
      fc.assert(
        fc.property(
          fc.array(
            fc.constantFrom(
              ...'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_-'.split('')
            ),
            { minLength: 11, maxLength: 11 }
          ).map(chars => chars.join('')),
          fc.integer({ min: 2, max: 5 }),
          (videoId, numExtractions) => {
            const url = `https://www.youtube.com/watch?v=${videoId}`;
            const results: (string | null)[] = [];
            
            for (let i = 0; i < numExtractions; i++) {
              results.push((service as any).extractVideoId(url));
            }
            
            // All results should be identical
            const firstResult = results[0];
            for (const result of results) {
              expect(result).toBe(firstResult);
            }
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Property: For any valid video ID, the same thumbnail URL should be
     * returned regardless of which URL format is used
     */
    test('should return same thumbnail URL for different URL formats of same video', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.array(
            fc.constantFrom(
              ...'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_-'.split('')
            ),
            { minLength: 11, maxLength: 11 }
          ).map(chars => chars.join('')),
          async (videoId) => {
            const watchUrl = `https://www.youtube.com/watch?v=${videoId}`;
            const shortUrl = `https://youtu.be/${videoId}`;
            const urlWithParams = `https://www.youtube.com/watch?v=${videoId}&list=PLxyz&index=1`;
            
            const thumbnail1 = await service.fetchYouTubeThumbnail(watchUrl);
            const thumbnail2 = await service.fetchYouTubeThumbnail(shortUrl);
            const thumbnail3 = await service.fetchYouTubeThumbnail(urlWithParams);
            
            // All should return the same thumbnail URL
            expect(thumbnail1).toBe(thumbnail2);
            expect(thumbnail2).toBe(thumbnail3);
          }
        ),
        { numRuns: 30 }
      );
    });
  });
});
