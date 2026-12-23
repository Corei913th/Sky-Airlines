import type { LoggerService } from '@/infrastructure/logger/logger';
import type { AbstractRedisService } from '../abstracts/redis-service';
import { ReadThroughCache } from '../read-through.cache';

describe('ReadThroughCache', () => {
  let redis: jest.Mocked<Pick<AbstractRedisService, 'get' | 'set'>>;
  let cache: ReadThroughCache;

  beforeEach(() => {
    redis = { get: jest.fn().mockResolvedValue(null), set: jest.fn().mockResolvedValue(undefined) };
    cache = new ReadThroughCache(
      redis as unknown as AbstractRedisService,
      { warn: jest.fn() } as unknown as LoggerService,
    );
  });

  it('returns the cached value without loading', async () => {
    redis.get.mockResolvedValue('{"a":1}');
    const load = jest.fn();

    await expect(cache.remember('k', 60, load)).resolves.toEqual({ a: 1 });
    expect(load).not.toHaveBeenCalled();
  });

  it('loads on a miss and stores the value with its TTL', async () => {
    await expect(cache.remember('k', 60, () => Promise.resolve({ a: 1 }))).resolves.toEqual({
      a: 1,
    });
    expect(redis.set).toHaveBeenCalledWith('k', '{"a":1}', 60);
  });

  it('shares one load between concurrent calls for the same key', async () => {
    const load = jest.fn().mockResolvedValue('v');

    const results = await Promise.all([
      cache.remember('k', 60, load),
      cache.remember('k', 60, load),
      cache.remember('k', 60, load),
    ]);

    expect(results).toEqual(['v', 'v', 'v']);
    expect(load).toHaveBeenCalledTimes(1);
  });

  it('does not share loads between different keys', async () => {
    const load = jest.fn().mockResolvedValue('v');

    await Promise.all([cache.remember('a', 60, load), cache.remember('b', 60, load)]);

    expect(load).toHaveBeenCalledTimes(2);
  });

  it('still answers when Redis fails to read or write', async () => {
    redis.get.mockRejectedValue(new Error('down'));
    redis.set.mockRejectedValue(new Error('down'));

    await expect(cache.remember('k', 60, () => Promise.resolve('v'))).resolves.toBe('v');
  });

  it('caches nothing and forgets the key when the load fails', async () => {
    const load = jest.fn().mockRejectedValueOnce(new Error('boom')).mockResolvedValueOnce('v');

    await expect(cache.remember('k', 60, load)).rejects.toThrow('boom');
    expect(redis.set).not.toHaveBeenCalled();
    await expect(cache.remember('k', 60, load)).resolves.toBe('v');
  });
});
