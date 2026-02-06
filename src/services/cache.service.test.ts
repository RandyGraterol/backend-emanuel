/**
 * Unit Tests for Cache Service
 * Tests basic cache operations: get, set, invalidate, clear
 * 
 * **Validates: Requirements 15.3**
 */

import { CacheService } from './cache.service';

describe('CacheService', () => {
  let cache: CacheService;

  beforeEach(() => {
    cache = new CacheService();
  });

  afterEach(() => {
    cache.clear();
  });

  describe('Basic Operations', () => {
    test('should set and get a value', () => {
      cache.set('test-key', 'test-value');
      const value = cache.get('test-key');
      expect(value).toBe('test-value');
    });

    test('should return null for non-existent key', () => {
      const value = cache.get('non-existent');
      expect(value).toBeNull();
    });

    test('should store different data types', () => {
      cache.set('string', 'hello');
      cache.set('number', 42);
      cache.set('boolean', true);
      cache.set('object', { name: 'test' });
      cache.set('array', [1, 2, 3]);

      expect(cache.get('string')).toBe('hello');
      expect(cache.get('number')).toBe(42);
      expect(cache.get('boolean')).toBe(true);
      expect(cache.get('object')).toEqual({ name: 'test' });
      expect(cache.get('array')).toEqual([1, 2, 3]);
    });

    test('should overwrite existing value', () => {
      cache.set('key', 'value1');
      cache.set('key', 'value2');
      expect(cache.get('key')).toBe('value2');
    });
  });

  describe('TTL (Time To Live)', () => {
    test('should return value before TTL expires', () => {
      cache.set('key', 'value', 1000); // 1 second TTL
      const value = cache.get('key');
      expect(value).toBe('value');
    });

    test('should return null after TTL expires', async () => {
      cache.set('key', 'value', 50); // 50ms TTL
      
      // Wait for TTL to expire
      await new Promise(resolve => setTimeout(resolve, 100));
      
      const value = cache.get('key');
      expect(value).toBeNull();
    });

    test('should use default TTL when not specified', () => {
      cache.set('key', 'value'); // Uses default 5 minutes
      const value = cache.get('key');
      expect(value).toBe('value');
    });

    test('should handle zero TTL (immediate expiration)', async () => {
      cache.set('key', 'value', 0);
      
      // Wait a tiny bit
      await new Promise(resolve => setTimeout(resolve, 10));
      
      const value = cache.get('key');
      expect(value).toBeNull();
    });

    test('should handle very long TTL', () => {
      const oneHour = 60 * 60 * 1000;
      cache.set('key', 'value', oneHour);
      const value = cache.get('key');
      expect(value).toBe('value');
    });
  });

  describe('Invalidation', () => {
    test('should invalidate a specific key', () => {
      cache.set('key1', 'value1');
      cache.set('key2', 'value2');
      
      cache.invalidate('key1');
      
      expect(cache.get('key1')).toBeNull();
      expect(cache.get('key2')).toBe('value2');
    });

    test('should handle invalidating non-existent key', () => {
      expect(() => cache.invalidate('non-existent')).not.toThrow();
    });

    test('should invalidate keys matching pattern', () => {
      cache.set('report:students', 'data1');
      cache.set('report:courses', 'data2');
      cache.set('settings:general', 'data3');
      
      cache.invalidatePattern('report:');
      
      expect(cache.get('report:students')).toBeNull();
      expect(cache.get('report:courses')).toBeNull();
      expect(cache.get('settings:general')).toBe('data3');
    });

    test('should invalidate all keys with partial pattern match', () => {
      cache.set('user:123:profile', 'data1');
      cache.set('user:456:profile', 'data2');
      cache.set('course:789', 'data3');
      
      cache.invalidatePattern('user:');
      
      expect(cache.get('user:123:profile')).toBeNull();
      expect(cache.get('user:456:profile')).toBeNull();
      expect(cache.get('course:789')).toBe('data3');
    });

    test('should handle pattern that matches no keys', () => {
      cache.set('key1', 'value1');
      cache.set('key2', 'value2');
      
      expect(() => cache.invalidatePattern('nonexistent')).not.toThrow();
      
      expect(cache.get('key1')).toBe('value1');
      expect(cache.get('key2')).toBe('value2');
    });
  });

  describe('Clear', () => {
    test('should clear all cache entries', () => {
      cache.set('key1', 'value1');
      cache.set('key2', 'value2');
      cache.set('key3', 'value3');
      
      cache.clear();
      
      expect(cache.get('key1')).toBeNull();
      expect(cache.get('key2')).toBeNull();
      expect(cache.get('key3')).toBeNull();
      expect(cache.size()).toBe(0);
    });

    test('should handle clearing empty cache', () => {
      expect(() => cache.clear()).not.toThrow();
      expect(cache.size()).toBe(0);
    });
  });

  describe('Utility Methods', () => {
    test('should return correct cache size', () => {
      expect(cache.size()).toBe(0);
      
      cache.set('key1', 'value1');
      expect(cache.size()).toBe(1);
      
      cache.set('key2', 'value2');
      expect(cache.size()).toBe(2);
      
      cache.invalidate('key1');
      expect(cache.size()).toBe(1);
    });

    test('should check if key exists', () => {
      cache.set('key', 'value');
      expect(cache.has('key')).toBe(true);
      expect(cache.has('non-existent')).toBe(false);
    });

    test('should return all cache keys', () => {
      cache.set('key1', 'value1');
      cache.set('key2', 'value2');
      cache.set('key3', 'value3');
      
      const keys = cache.keys();
      expect(keys).toHaveLength(3);
      expect(keys).toContain('key1');
      expect(keys).toContain('key2');
      expect(keys).toContain('key3');
    });
  });

  describe('Edge Cases', () => {
    test('should handle empty string as key', () => {
      cache.set('', 'value');
      expect(cache.get('')).toBe('value');
    });

    test('should handle null as value', () => {
      cache.set('key', null);
      expect(cache.get('key')).toBeNull();
    });

    test('should handle undefined as value', () => {
      cache.set('key', undefined);
      expect(cache.get('key')).toBeUndefined();
    });

    test('should handle special characters in keys', () => {
      const specialKey = 'key:with:colons/and/slashes-and-dashes';
      cache.set(specialKey, 'value');
      expect(cache.get(specialKey)).toBe('value');
    });

    test('should handle large objects', () => {
      const largeObject = {
        data: Array(1000).fill({ id: 1, name: 'test', value: 123 })
      };
      cache.set('large', largeObject);
      expect(cache.get('large')).toEqual(largeObject);
    });
  });

  describe('Concurrent Operations', () => {
    test('should handle multiple sets to same key', () => {
      cache.set('key', 'value1');
      cache.set('key', 'value2');
      cache.set('key', 'value3');
      expect(cache.get('key')).toBe('value3');
    });

    test('should handle rapid get/set operations', () => {
      for (let i = 0; i < 100; i++) {
        cache.set(`key${i}`, `value${i}`);
      }
      
      for (let i = 0; i < 100; i++) {
        expect(cache.get(`key${i}`)).toBe(`value${i}`);
      }
    });
  });
});
