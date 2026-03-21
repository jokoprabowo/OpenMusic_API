import * as path from 'node:path';
import * as fs from 'node:fs';
import dotenv from 'dotenv';

if (process.env.NODE_ENV !== 'production') {
  const envPath = path.resolve(__dirname, '../..', `.env.${process.env.NODE_ENV || 'development'}`);

  if (fs.existsSync(envPath)) {
    dotenv.config({ path: envPath });
    console.log(`✅ Loaded environment from ${envPath}`);
  } else {
    console.warn(`⚠️ No environment file found at ${envPath}`);
  }
}

export const config = {
  HOST: process.env.HOST,
  PORT: process.env.PORT,
  NODE_ENV: process.env.NODE_ENV,
  PGUSER: process.env.PGUSER,
  PGHOST: process.env.PGHOST,
  PGPASSWORD: process.env.PGPASSWORD,
  PGDATABASE: process.env.PGDATABASE,
  PGPORT: process.env.PGPORT,
  DATABASE_URL: process.env.DATABASE_URL,
  ACCESS_TOKEN_KEY: process.env.ACCESS_TOKEN_KEY,
  REFRESH_TOKEN_KEY: process.env.REFRESH_TOKEN_KEY,
  ACCESS_TOKEN_AGE: process.env.ACCESS_TOKEN_AGE,
  RABBITMQ_URL: process.env.RABBITMQ_URL,
  REDIS_URL: process.env.REDIS_URL,
};
