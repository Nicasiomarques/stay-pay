import { Test, TestingModule } from '@nestjs/testing';
import { CacheService } from './cache.service';

describe('CacheService', () => {
  let service: CacheService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CacheService],
    }).compile();

    service = module.get<CacheService>(CacheService);
  });

  afterEach(() => {
    service.flushAll();
  });

  describe('set and get', () => {
    it('should set and get a value', () => {
      const key = 'test-key';
      const value = { data: 'test-value' };

      const setResult = service.set(key, value);
      expect(setResult).toBe(true);

      const result = service.get(key);
      expect(result).toEqual(value);
    });

    it('should return undefined for non-existent key', () => {
      const result = service.get('non-existent-key');
      expect(result).toBeUndefined();
    });

    it('should set value with custom TTL', () => {
      const key = 'test-key';
      const value = { data: 'test-value' };
      const customTTL = 60;

      const setResult = service.set(key, value, customTTL);
      expect(setResult).toBe(true);

      const result = service.get(key);
      expect(result).toEqual(value);
    });
  });

  describe('has', () => {
    it('should return true for existing key', () => {
      const key = 'test-key';
      service.set(key, 'value');

      const result = service.has(key);
      expect(result).toBe(true);
    });

    it('should return false for non-existent key', () => {
      const result = service.has('non-existent-key');
      expect(result).toBe(false);
    });
  });

  describe('del', () => {
    it('should delete a specific key', () => {
      const key = 'test-key';
      service.set(key, 'value');

      const result = service.del(key);
      expect(result).toBe(1);

      expect(service.has(key)).toBe(false);
    });

    it('should return 0 when deleting non-existent key', () => {
      const result = service.del('non-existent-key');
      expect(result).toBe(0);
    });
  });

  describe('delPattern', () => {
    it('should delete all keys matching pattern', () => {
      service.set('hotels:page=1', 'value1');
      service.set('hotels:page=2', 'value2');
      service.set('hotel:1', 'value3');
      service.set('other-key', 'value4');

      service.delPattern('hotels:');

      expect(service.has('hotels:page=1')).toBe(false);
      expect(service.has('hotels:page=2')).toBe(false);
      expect(service.has('hotel:1')).toBe(true);
      expect(service.has('other-key')).toBe(true);
    });
  });

  describe('flushAll', () => {
    it('should delete all keys', () => {
      service.set('key1', 'value1');
      service.set('key2', 'value2');
      service.set('key3', 'value3');

      service.flushAll();

      expect(service.keys()).toHaveLength(0);
    });
  });

  describe('keys', () => {
    it('should return all keys', () => {
      service.set('key1', 'value1');
      service.set('key2', 'value2');

      const result = service.keys();

      expect(result).toContain('key1');
      expect(result).toContain('key2');
    });
  });

  describe('getStats', () => {
    it('should return cache statistics', () => {
      service.set('key1', 'value1');
      service.set('key2', 'value2');

      const stats = service.getStats();

      expect(stats).toHaveProperty('keys');
      expect(stats).toHaveProperty('hits');
      expect(stats).toHaveProperty('misses');
      expect(stats).toHaveProperty('ksize');
      expect(stats).toHaveProperty('vsize');
    });
  });
});
