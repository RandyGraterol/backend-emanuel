/**
 * Unit Tests for Media Fetcher Service
 * Tests specific examples and edge cases for YouTube URL parsing and thumbnail fetching
 * 
 * **Validates: Requirements 4.1, 4.2, 4.5**
 */

import { MediaFetcherService } from './media-fetcher.service';

describe('MediaFetcherService', () => {
  let service: MediaFetcherService;

  beforeEach(() => {
    service = new MediaFetcherService();
  });

  describe('extractVideoId', () => {
    describe('Standard YouTube watch URLs', () => {
      test('should extract video ID from standard youtube.com/watch URL', () => {
        const url = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';
        const result = (service as any).extractVideoId(url);
        expect(result).toBe('dQw4w9WgXcQ');
      });

      test('should extract video ID from youtube.com/watch URL without www', () => {
        const url = 'https://youtube.com/watch?v=dQw4w9WgXcQ';
        const result = (service as any).extractVideoId(url);
        expect(result).toBe('dQw4w9WgXcQ');
      });

      test('should extract video ID from URL with additional query parameters', () => {
        const url = 'https://www.youtube.com/watch?v=UMz7a1KygYM&list=RDQhnT4k_I_Yc&index=27';
        const result = (service as any).extractVideoId(url);
        expect(result).toBe('UMz7a1KygYM');
      });

      test('should extract video ID from URL with timestamp parameter', () => {
        const url = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=42s';
        const result = (service as any).extractVideoId(url);
        expect(result).toBe('dQw4w9WgXcQ');
      });

      test('should extract video ID from URL with feature parameter', () => {
        const url = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ&feature=youtu.be';
        const result = (service as any).extractVideoId(url);
        expect(result).toBe('dQw4w9WgXcQ');
      });
    });

    describe('Shortened youtu.be URLs', () => {
      test('should extract video ID from shortened youtu.be URL', () => {
        const url = 'https://youtu.be/dQw4w9WgXcQ';
        const result = (service as any).extractVideoId(url);
        expect(result).toBe('dQw4w9WgXcQ');
      });

      test('should extract video ID from youtu.be URL with query parameters', () => {
        const url = 'https://youtu.be/dQw4w9WgXcQ?t=42';
        const result = (service as any).extractVideoId(url);
        expect(result).toBe('dQw4w9WgXcQ');
      });

      test('should extract video ID from youtu.be URL with feature parameter', () => {
        const url = 'https://youtu.be/dQw4w9WgXcQ?feature=share';
        const result = (service as any).extractVideoId(url);
        expect(result).toBe('dQw4w9WgXcQ');
      });
    });

    describe('Video IDs with special characters', () => {
      test('should extract video ID with underscores', () => {
        const url = 'https://www.youtube.com/watch?v=abc_def_123';
        const result = (service as any).extractVideoId(url);
        expect(result).toBe('abc_def_123');
      });

      test('should extract video ID with hyphens', () => {
        const url = 'https://www.youtube.com/watch?v=abc-def-123';
        const result = (service as any).extractVideoId(url);
        expect(result).toBe('abc-def-123');
      });

      test('should extract video ID with mixed case', () => {
        const url = 'https://www.youtube.com/watch?v=AbC123XyZ99';
        const result = (service as any).extractVideoId(url);
        expect(result).toBe('AbC123XyZ99');
      });
    });

    describe('Invalid URLs', () => {
      test('should return null for empty string', () => {
        const result = (service as any).extractVideoId('');
        expect(result).toBeNull();
      });

      test('should return null for null input', () => {
        const result = (service as any).extractVideoId(null);
        expect(result).toBeNull();
      });

      test('should return null for undefined input', () => {
        const result = (service as any).extractVideoId(undefined);
        expect(result).toBeNull();
      });

      test('should return null for non-YouTube URL', () => {
        const url = 'https://example.com/video';
        const result = (service as any).extractVideoId(url);
        expect(result).toBeNull();
      });

      test('should return null for YouTube URL without video ID', () => {
        const url = 'https://www.youtube.com/';
        const result = (service as any).extractVideoId(url);
        expect(result).toBeNull();
      });

      test('should return null for YouTube URL with invalid video ID format', () => {
        const url = 'https://www.youtube.com/watch?v=invalid';
        const result = (service as any).extractVideoId(url);
        expect(result).toBeNull();
      });

      test('should return null for video ID that is too short', () => {
        const url = 'https://www.youtube.com/watch?v=short';
        const result = (service as any).extractVideoId(url);
        expect(result).toBeNull();
      });

      test('should return null for video ID that is too long', () => {
        const url = 'https://www.youtube.com/watch?v=toolongvideoid123';
        const result = (service as any).extractVideoId(url);
        expect(result).toBeNull();
      });

      test('should return null for malformed YouTube URL', () => {
        const url = 'https://www.youtube.com/watch';
        const result = (service as any).extractVideoId(url);
        expect(result).toBeNull();
      });

      test('should return null for YouTube channel URL', () => {
        const url = 'https://www.youtube.com/channel/UCxxxxxx';
        const result = (service as any).extractVideoId(url);
        expect(result).toBeNull();
      });

      test('should return null for YouTube playlist URL', () => {
        const url = 'https://www.youtube.com/playlist?list=PLxxxxxx';
        const result = (service as any).extractVideoId(url);
        expect(result).toBeNull();
      });
    });

    describe('Edge cases', () => {
      test('should handle URL with trailing whitespace', () => {
        const url = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ ';
        const result = (service as any).extractVideoId(url);
        expect(result).toBe('dQw4w9WgXcQ');
      });

      test('should handle URL with multiple query parameters in different order', () => {
        const url = 'https://www.youtube.com/watch?list=PLxxx&v=dQw4w9WgXcQ&index=1';
        const result = (service as any).extractVideoId(url);
        expect(result).toBe('dQw4w9WgXcQ');
      });

      test('should return null for non-string input (number)', () => {
        const result = (service as any).extractVideoId(123 as any);
        expect(result).toBeNull();
      });

      test('should return null for non-string input (object)', () => {
        const result = (service as any).extractVideoId({} as any);
        expect(result).toBeNull();
      });

      test('should return null for non-string input (array)', () => {
        const result = (service as any).extractVideoId([] as any);
        expect(result).toBeNull();
      });
    });
  });

  describe('fetchYouTubeThumbnail', () => {
    describe('Valid YouTube URLs', () => {
      test('should return thumbnail URL for standard youtube.com/watch URL', async () => {
        const url = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';
        const thumbnailUrl = await service.fetchYouTubeThumbnail(url);
        
        expect(thumbnailUrl).not.toBeNull();
        expect(thumbnailUrl).toBe('https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg');
      });

      test('should return thumbnail URL for shortened youtu.be URL', async () => {
        const url = 'https://youtu.be/dQw4w9WgXcQ';
        const thumbnailUrl = await service.fetchYouTubeThumbnail(url);
        
        expect(thumbnailUrl).not.toBeNull();
        expect(thumbnailUrl).toBe('https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg');
      });

      test('should return thumbnail URL for URL with query parameters', async () => {
        const url = 'https://www.youtube.com/watch?v=UMz7a1KygYM&list=RDQhnT4k_I_Yc&index=27';
        const thumbnailUrl = await service.fetchYouTubeThumbnail(url);
        
        expect(thumbnailUrl).not.toBeNull();
        expect(thumbnailUrl).toBe('https://img.youtube.com/vi/UMz7a1KygYM/hqdefault.jpg');
      });

      test('should return same thumbnail URL for different URL formats of same video', async () => {
        const watchUrl = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';
        const shortUrl = 'https://youtu.be/dQw4w9WgXcQ';
        
        const thumbnail1 = await service.fetchYouTubeThumbnail(watchUrl);
        const thumbnail2 = await service.fetchYouTubeThumbnail(shortUrl);
        
        expect(thumbnail1).toBe(thumbnail2);
      });
    });

    describe('Invalid URLs', () => {
      test('should return null for empty string', async () => {
        const thumbnailUrl = await service.fetchYouTubeThumbnail('');
        expect(thumbnailUrl).toBeNull();
      });

      test('should return null for non-YouTube URL', async () => {
        const url = 'https://example.com/video';
        const thumbnailUrl = await service.fetchYouTubeThumbnail(url);
        expect(thumbnailUrl).toBeNull();
      });

      test('should return null for invalid YouTube URL', async () => {
        const url = 'https://www.youtube.com/watch?v=invalid';
        const thumbnailUrl = await service.fetchYouTubeThumbnail(url);
        expect(thumbnailUrl).toBeNull();
      });

      test('should return null for YouTube URL without video ID', async () => {
        const url = 'https://www.youtube.com/';
        const thumbnailUrl = await service.fetchYouTubeThumbnail(url);
        expect(thumbnailUrl).toBeNull();
      });

      test('should return null for malformed URL', async () => {
        const url = 'not-a-url';
        const thumbnailUrl = await service.fetchYouTubeThumbnail(url);
        expect(thumbnailUrl).toBeNull();
      });
    });

    describe('Thumbnail URL format', () => {
      test('should construct thumbnail URL with correct format', async () => {
        const url = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';
        const thumbnailUrl = await service.fetchYouTubeThumbnail(url);
        
        expect(thumbnailUrl).toMatch(/^https:\/\/img\.youtube\.com\/vi\/[a-zA-Z0-9_-]{11}\/hqdefault\.jpg$/);
      });

      test('should use hqdefault quality for thumbnails', async () => {
        const url = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';
        const thumbnailUrl = await service.fetchYouTubeThumbnail(url);
        
        expect(thumbnailUrl).toContain('hqdefault.jpg');
      });

      test('should include video ID in thumbnail URL', async () => {
        const videoId = 'dQw4w9WgXcQ';
        const url = `https://www.youtube.com/watch?v=${videoId}`;
        const thumbnailUrl = await service.fetchYouTubeThumbnail(url);
        
        expect(thumbnailUrl).toContain(videoId);
      });
    });

    describe('Error handling', () => {
      test('should handle errors gracefully and return null', async () => {
        // Test with a URL that will cause an error in extraction
        const url = 'https://www.youtube.com/watch?v=' + 'x'.repeat(1000);
        const thumbnailUrl = await service.fetchYouTubeThumbnail(url);
        expect(thumbnailUrl).toBeNull();
      });

      test('should not throw exception on invalid input', async () => {
        await expect(service.fetchYouTubeThumbnail('')).resolves.not.toThrow();
        await expect(service.fetchYouTubeThumbnail('invalid')).resolves.not.toThrow();
      });
    });

    describe('Real-world examples', () => {
      test('should handle the seeded video URL from requirements', async () => {
        const url = 'https://www.youtube.com/watch?v=UMz7a1KygYM&list=RDQhnT4k_I_Yc&index=27';
        const thumbnailUrl = await service.fetchYouTubeThumbnail(url);
        
        expect(thumbnailUrl).not.toBeNull();
        expect(thumbnailUrl).toBe('https://img.youtube.com/vi/UMz7a1KygYM/hqdefault.jpg');
      });

      test('should handle popular video formats', async () => {
        const testCases = [
          { url: 'https://www.youtube.com/watch?v=jNQXAC9IVRw', id: 'jNQXAC9IVRw' },
          { url: 'https://youtu.be/jNQXAC9IVRw', id: 'jNQXAC9IVRw' },
          { url: 'https://www.youtube.com/watch?v=9bZkp7q19f0', id: '9bZkp7q19f0' },
        ];

        for (const testCase of testCases) {
          const thumbnailUrl = await service.fetchYouTubeThumbnail(testCase.url);
          expect(thumbnailUrl).toContain(testCase.id);
          expect(thumbnailUrl).toContain('img.youtube.com/vi');
        }
      });
    });
  });

  describe('Integration scenarios', () => {
    test('should handle multiple consecutive calls', async () => {
      const url = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';
      
      const result1 = await service.fetchYouTubeThumbnail(url);
      const result2 = await service.fetchYouTubeThumbnail(url);
      const result3 = await service.fetchYouTubeThumbnail(url);
      
      expect(result1).toBe(result2);
      expect(result2).toBe(result3);
    });

    test('should handle different videos in sequence', async () => {
      const urls = [
        'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        'https://www.youtube.com/watch?v=jNQXAC9IVRw',
        'https://youtu.be/9bZkp7q19f0',
      ];
      
      const thumbnails = await Promise.all(
        urls.map(url => service.fetchYouTubeThumbnail(url))
      );
      
      // All should be non-null
      thumbnails.forEach(thumbnail => {
        expect(thumbnail).not.toBeNull();
      });
      
      // All should be different
      expect(new Set(thumbnails).size).toBe(thumbnails.length);
    });

    test('should handle mix of valid and invalid URLs', async () => {
      const urls = [
        'https://www.youtube.com/watch?v=dQw4w9WgXcQ', // valid
        'https://example.com', // invalid
        'https://youtu.be/jNQXAC9IVRw', // valid
        'invalid-url', // invalid
      ];
      
      const thumbnails = await Promise.all(
        urls.map(url => service.fetchYouTubeThumbnail(url))
      );
      
      expect(thumbnails[0]).not.toBeNull();
      expect(thumbnails[1]).toBeNull();
      expect(thumbnails[2]).not.toBeNull();
      expect(thumbnails[3]).toBeNull();
    });
  });
});
