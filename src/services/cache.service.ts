/**
 * Cache Service
 * In-memory cache with TTL (Time To Live) support
 * Used to optimize frequent database queries for reports
 * 
 * **Validates: Requirements 15.3**
 */

interface CacheEntry {
  value: any;
  expiresAt: number;
}

export class CacheService {
  private cache: Map<string, CacheEntry>;
  private readonly DEFAULT_TTL = 5 * 60 * 1000; // 5 minutes in milliseconds

  constructor() {
    this.cache = new Map<string, CacheEntry>();
  }

  /**
   * Get a value from the cache
   * Returns null if the key doesn't exist or has expired
   * 
   * @param key - Cache key
   * @returns Cached value or null
   */
  get(key: string): any | null {
    const entry = this.cache.get(key);

    if (!entry) {
      return null;
    }

    // Check if entry has expired
    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return null;
    }

    return entry.value;
  }

  /**
   * Set a value in the cache with optional TTL
   * 
   * @param key - Cache key
   * @param value - Value to cache
   * @param ttl - Time to live in milliseconds (optional, defaults to 5 minutes)
   */
  set(key: string, value: any, ttl?: number): void {
    const timeToLive = ttl !== undefined ? ttl : this.DEFAULT_TTL;
    const expiresAt = Date.now() + timeToLive;

    this.cache.set(key, {
      value,
      expiresAt,
    });
  }

  /**
   * Invalidate (delete) a specific cache entry
   * 
   * @param key - Cache key to invalidate
   */
  invalidate(key: string): void {
    this.cache.delete(key);
  }

  /**
   * Invalidate all cache entries matching a pattern
   * Pattern matching uses simple string includes
   * 
   * @param pattern - Pattern to match against cache keys
   * @example
   * // Invalidate all report caches
   * cache.invalidatePattern('report:');
   * 
   * // Invalidate all student-related caches
   * cache.invalidatePattern('student:');
   */
  invalidatePattern(pattern: string): void {
    const keysToDelete: string[] = [];

    // Find all keys matching the pattern
    for (const key of this.cache.keys()) {
      if (key.includes(pattern)) {
        keysToDelete.push(key);
      }
    }

    // Delete matching keys
    for (const key of keysToDelete) {
      this.cache.delete(key);
    }
  }

  /**
   * Clear all cache entries
   */
  clear(): void {
    this.cache.clear();
  }

  /**
   * Get the number of entries in the cache
   * Useful for testing and monitoring
   * 
   * @returns Number of cache entries
   */
  size(): number {
    return this.cache.size;
  }

  /**
   * Check if a key exists in the cache (even if expired)
   * Mainly used for testing
   * 
   * @param key - Cache key
   * @returns True if key exists
   */
  has(key: string): boolean {
    return this.cache.has(key);
  }

  /**
   * Get all cache keys
   * Mainly used for testing and debugging
   * 
   * @returns Array of cache keys
   */
  keys(): string[] {
    return Array.from(this.cache.keys());
  }
}

// Export singleton instance
export const cacheService = new CacheService();
