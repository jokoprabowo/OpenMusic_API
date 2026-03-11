import redis from 'redis';

class CacheService {
  constructor(private readonly _client: redis.RedisClientType) {}

  async set(key: string, value: string, expirationInSecond = 1800): Promise<void> {
    await this._client.set(key, value, {
      EX: expirationInSecond,
    });
  }

  async get(key: string): Promise<string | null> {
    return await this._client.get(key);
  }

  async delete(key: string): Promise<number> {
    return await this._client.del(key);
  }
}

export default CacheService;
