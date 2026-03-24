import { Pool } from 'pg';
import { createClient, RedisClientType } from 'redis';
import mongoose from 'mongoose';
import { config } from '.';

export const pool = new Pool();

export const mongoDb = async () => {
  await mongoose.connect(config.MONGODB_URL!)
    .catch((error) => console.error('An error occurred', error));
};

export const redisClient: RedisClientType = createClient({
  url: config.REDIS_URL,
});
