import { Pool } from 'pg';
import { createClient, RedisClientType } from 'redis';
import { config } from '.';

export const pool = new Pool();

export const redisClient: RedisClientType = createClient({
  url: config.REDIS_URL,
});
