import { Pool } from 'pg';
import { createClient, RedisClientType } from 'redis';

export const pool = new Pool();

export const redisClient: RedisClientType = createClient({
  url: process.env.REDIS_URL,
});
