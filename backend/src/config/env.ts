import dotenv from 'dotenv';

dotenv.config();

export const ENV = {
  PORT: Number(process.env.PORT ?? 4000),
  DATABASE_URL:
    process.env.DATABASE_URL ??
    'postgresql://postgres:postgres@localhost:5432/quickdrop',
  CORS_ORIGIN: process.env.CORS_ORIGIN ?? '*',
  AUTO_SEED_EMPTY: (process.env.AUTO_SEED_EMPTY ?? 'true') === 'true',
};
