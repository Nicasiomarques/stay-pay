import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import * as NodeCache from 'node-cache';

@Injectable()
export class CacheService implements OnModuleInit {
  private readonly cache: NodeCache;
  private readonly logger = new Logger(CacheService.name);
  private readonly defaultTTL: number;

  constructor() {
    const ttl = parseInt(process.env.CACHE_TTL || '300', 10);
    this.defaultTTL = ttl;

    // TTL in seconds, checkperiod in seconds (for automatic deletion)
    this.cache = new NodeCache({
      stdTTL: ttl, // Default TTL from env or 5 minutes
      checkperiod: ttl + 20, // Check for expired keys every ttl+20 seconds
      useClones: false, // Performance optimization - don't clone objects
    });
  }

  onModuleInit() {
    this.logger.log(`Local cache initialized (node-cache) with TTL: ${this.defaultTTL}s`);
  }

  /**
   * Get value from cache
   */
  get<T>(key: string): T | undefined {
    return this.cache.get<T>(key);
  }

  /**
   * Set value in cache with optional TTL
   */
  set<T>(key: string, value: T, ttl?: number): boolean {
    const ttlValue = ttl ?? this.defaultTTL;
    return this.cache.set(key, value, ttlValue);
  }

  /**
   * Delete a specific key
   */
  del(key: string): number {
    return this.cache.del(key);
  }

  /**
   * Delete all keys matching a pattern
   */
  delPattern(pattern: string): void {
    const keys = this.cache.keys();
    const matchingKeys = keys.filter((key) => key.includes(pattern));
    if (matchingKeys.length > 0) {
      this.cache.del(matchingKeys);
      this.logger.debug(`Deleted ${matchingKeys.length} keys matching pattern: ${pattern}`);
    }
  }

  /**
   * Flush all keys from cache
   */
  flushAll(): void {
    this.cache.flushAll();
    this.logger.warn('Cache flushed');
  }

  /**
   * Get cache statistics
   */
  getStats(): NodeCache.Stats {
    return this.cache.getStats();
  }

  /**
   * Check if key exists
   */
  has(key: string): boolean {
    return this.cache.has(key);
  }

  /**
   * Get all keys
   */
  keys(): string[] {
    return this.cache.keys();
  }
}
