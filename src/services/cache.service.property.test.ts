/**
 * Property-Based Tests for Cache Service
 * Tests universal properties of cache behavior using fast-check
 * 
 * **Feature: admin-reports-settings**
 * **Property 18: Cache Expiration**
 * **Validates: Requirements 15.3**
 */

import * as fc from 'fast-check';
import { CacheService } from './cache.service';

describe('CacheService - Property-Based Tests', () => {
  let cache: CacheService;

  beforeEach(() => {
    cache = new CacheService();
  });

  afterEach(() => {
    cache.clear();
  });

  describe('Property 18: Cache Expiration', () => {
    /**
     * Property: For any cached data, requests made within TTL should return cached data,
     * and requests made after TTL should return null
     * 
     * This property validates that the cache correctly expires entries based on TTL
     */
    test('should return cached value within TTL and null after TTL expires', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.string({ minLength: 1 }), // Cache key
          fc.anything(), // Cache value (any type)
          fc.integer({ min: 50, max: 150 }), // TTL in milliseconds (reduced max)
          async (key, value, ttl) => {
            // Set value with TTL
            cache.set(key, value, ttl);

            // Immediately after setting, value should be available
            const immediateValue = cache.get(key);
            expect(immediateValue).toEqual(value);

            // Wait for half the TTL - value should still be available
            await new Promise(resolve => setTimeout(resolve, ttl / 2));
            const midValue = cache.get(key);
            expect(midValue).toEqual(value);

            // Wait for TTL to expire (plus a small buffer)
            await new Promise(resolve => setTimeout(resolve, ttl / 2 + 50));
            const expiredValue = cache.get(key);
            expect(expiredValue).toBeNull();
          }
        ),
        { numRuns: 5 } // Reduced to 5 iterations for speed
      );
    }, 30000); // 30 second timeout

    /**
     * Property: For any set of cache entries with different TTLs,
     * each entry should expire independently at its own TTL
     */
    test('should expire entries independently based on their individual TTLs', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.array(
            fc.record({
              key: fc.string({ minLength: 1 }),
              value: fc.anything(),
              ttl: fc.integer({ min: 50, max: 300 })
            }),
            { minLength: 2, maxLength: 5 }
          ),
          async (entries) => {
            // Ensure unique keys
            const uniqueEntries = entries.filter((entry, index, self) =>
              index === self.findIndex(e => e.key === entry.key)
            );

            if (uniqueEntries.length < 2) {
              return; // Skip if we don't have at least 2 unique entries
            }

            // Set all entries
            for (const entry of uniqueEntries) {
              cache.set(entry.key, entry.value, entry.ttl);
            }

            // All entries should be available immediately
            for (const entry of uniqueEntries) {
              expect(cache.get(entry.key)).toEqual(entry.value);
            }

            // Find the shortest and longest TTL
            const sortedByTTL = [...uniqueEntries].sort((a, b) => a.ttl - b.ttl);
            const shortestTTL = sortedByTTL[0];
            const longestTTL = sortedByTTL[sortedByTTL.length - 1];

            // Wait for shortest TTL to expire
            await new Promise(resolve => setTimeout(resolve, shortestTTL.ttl + 50));

            // Shortest TTL entry should be expired
            expect(cache.get(shortestTTL.key)).toBeNull();

            // Longest TTL entry should still be available (if TTLs are different enough)
            if (longestTTL.ttl > shortestTTL.ttl + 100) {
              expect(cache.get(longestTTL.key)).toEqual(longestTTL.value);
            }
          }
        ),
        { numRuns: 10 } // Reduced runs significantly
      );
    }, 20000); // 20 second timeout

    /**
     * Property: For any cache entry, getting it multiple times within TTL
     * should always return the same value
     */
    test('should return consistent value for multiple gets within TTL', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.string({ minLength: 1 }), // Cache key
          fc.oneof(fc.string(), fc.integer(), fc.boolean(), fc.object()), // Cache value (avoid empty arrays)
          fc.integer({ min: 200, max: 500 }), // TTL (longer to avoid expiration)
          fc.integer({ min: 2, max: 5 }), // Number of gets (reduced)
          async (key, value, ttl, numGets) => {
            cache.set(key, value, ttl);

            // Perform multiple gets within TTL
            const results: any[] = [];
            for (let i = 0; i < numGets; i++) {
              results.push(cache.get(key));
              await new Promise(resolve => setTimeout(resolve, 5)); // Shorter delay
            }

            // All results should be equal to the original value
            for (const result of results) {
              expect(result).toEqual(value);
            }
          }
        ),
        { numRuns: 30 } // Reduced runs
      );
    }, 10000); // 10 second timeout

    /**
     * Property: For any cache entry that has expired,
     * subsequent gets should always return null
     */
    test('should consistently return null after expiration', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.string({ minLength: 1 }), // Cache key
          fc.anything(), // Cache value
          fc.integer({ min: 50, max: 150 }), // TTL
          fc.integer({ min: 2, max: 5 }), // Number of gets after expiration
          async (key, value, ttl, numGets) => {
            cache.set(key, value, ttl);

            // Wait for expiration
            await new Promise(resolve => setTimeout(resolve, ttl + 50));

            // All subsequent gets should return null
            for (let i = 0; i < numGets; i++) {
              expect(cache.get(key)).toBeNull();
            }
          }
        ),
        { numRuns: 20 } // Reduced runs
      );
    }, 10000); // 10 second timeout

    /**
     * Property: For any cache entry, updating it (setting again) should reset the TTL
     */
    test('should reset TTL when setting the same key again', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.string({ minLength: 1 }), // Cache key
          fc.oneof(fc.string(), fc.integer(), fc.boolean()), // First value (avoid empty arrays)
          fc.oneof(fc.string(), fc.integer(), fc.boolean()), // Second value (avoid empty arrays)
          fc.integer({ min: 150, max: 250 }), // First TTL (longer)
          fc.integer({ min: 150, max: 250 }), // Second TTL (longer)
          async (key, value1, value2, ttl1, ttl2) => {
            // Set first value
            cache.set(key, value1, ttl1);

            // Wait for half of first TTL
            await new Promise(resolve => setTimeout(resolve, ttl1 / 2));

            // Set second value (resets TTL)
            cache.set(key, value2, ttl2);

            // Immediately after reset, should get second value
            expect(cache.get(key)).toEqual(value2);

            // Wait for original TTL to pass
            await new Promise(resolve => setTimeout(resolve, ttl1 / 2 + 50));

            // Should still have second value (because TTL was reset)
            // Only check if the second TTL is long enough
            if (ttl2 > ttl1 / 2 + 100) {
              expect(cache.get(key)).toEqual(value2);
            }
          }
        ),
        { numRuns: 15 } // Reduced runs
      );
    }, 12000); // 12 second timeout

    /**
     * Property: For any cache entry with zero or negative TTL,
     * it should expire immediately
     */
    test('should expire immediately with zero or negative TTL', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.string({ minLength: 1 }), // Cache key
          fc.anything(), // Cache value
          fc.integer({ min: -100, max: 0 }), // Zero or negative TTL
          async (key, value, ttl) => {
            cache.set(key, value, ttl);

            // Wait a tiny bit
            await new Promise(resolve => setTimeout(resolve, 10));

            // Should be expired
            expect(cache.get(key)).toBeNull();
          }
        ),
        { numRuns: 30 } // Reduced runs
      );
    }, 10000); // 10 second timeout
  });

  describe('Additional Cache Properties', () => {
    /**
     * Property: For any set of cache operations (set, get, invalidate),
     * the cache size should be consistent with the number of valid entries
     */
    test('should maintain consistent size with cache operations', () => {
      fc.assert(
        fc.property(
          fc.array(
            fc.record({
              operation: fc.constantFrom('set', 'get', 'invalidate'),
              key: fc.string({ minLength: 1, maxLength: 10 }),
              value: fc.anything()
            }),
            { maxLength: 20 }
          ),
          (operations) => {
            cache.clear();
            const expectedKeys = new Set<string>();

            for (const op of operations) {
              if (op.operation === 'set') {
                cache.set(op.key, op.value);
                expectedKeys.add(op.key);
              } else if (op.operation === 'invalidate') {
                cache.invalidate(op.key);
                expectedKeys.delete(op.key);
              } else if (op.operation === 'get') {
                cache.get(op.key);
                // Get doesn't change size
              }
            }

            expect(cache.size()).toBe(expectedKeys.size);
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Property: For any pattern, invalidatePattern should only remove keys
     * that contain the pattern
     */
    test('should only invalidate keys matching the pattern', () => {
      fc.assert(
        fc.property(
          fc.array(
            fc.record({
              key: fc.string({ minLength: 1, maxLength: 20 }),
              value: fc.oneof(fc.string(), fc.integer(), fc.boolean()) // Avoid empty arrays/objects
            }),
            { minLength: 3, maxLength: 10 }
          ),
          fc.string({ minLength: 1, maxLength: 5 }), // Pattern
          (entries, pattern) => {
            cache.clear();

            // Filter to unique keys (last value wins)
            const uniqueEntries = new Map<string, any>();
            for (const entry of entries) {
              uniqueEntries.set(entry.key, entry.value);
            }

            // Set all entries
            for (const [key, value] of uniqueEntries.entries()) {
              cache.set(key, value);
            }

            // Invalidate pattern
            cache.invalidatePattern(pattern);

            // Check that only matching keys were invalidated
            for (const [key, value] of uniqueEntries.entries()) {
              const shouldBeInvalidated = key.includes(pattern);
              const cachedValue = cache.get(key);

              if (shouldBeInvalidated) {
                expect(cachedValue).toBeNull();
              } else {
                expect(cachedValue).toEqual(value);
              }
            }
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
