import { Injectable } from '@nestjs/common';
import { LoggerService } from '@/infrastructure/logger/logger';
import { AbstractRedisService } from './abstracts/redis-service';

/**
 * Cache-aside on Redis for JSON-serialisable values. Concurrent calls for one key share a single
 * `load`, and a Redis failure only turns the call into a miss.
 */
@Injectable()
export class ReadThroughCache {
  private readonly loading = new Map<string, Promise<unknown>>();

  constructor(
    private readonly redis: AbstractRedisService,
    private readonly logger: LoggerService,
  ) {}

  /**
   * Returns the cached value for the key, or loads it, caches it and returns it.
   *
   * @param key The cache key.
   * @param ttlSeconds How long a loaded value stays cached.
   * @param load Produces the value on a miss; a value that fails to load is not cached.
   * @returns {Promise<T>} The cached or freshly loaded value.
   */
  remember<T>(key: string, ttlSeconds: number, load: () => Promise<T>): Promise<T> {
    const pending = this.loading.get(key) as Promise<T> | undefined;
    if (pending != null) return pending;

    const promise = this.readOrLoad(key, ttlSeconds, load).finally(() => this.loading.delete(key));
    this.loading.set(key, promise);
    return promise;
  }

  private async readOrLoad<T>(key: string, ttlSeconds: number, load: () => Promise<T>): Promise<T> {
    const hit = await this.redis.get(key).catch(() => null);
    if (hit !== null) return JSON.parse(hit) as T;

    const value = await load();
    await this.redis.set(key, JSON.stringify(value), ttlSeconds).catch((error: Error) => {
      this.logger.warn('Cache write failed', { key, error: error.message });
    });
    return value;
  }
}
