import dotenv from 'dotenv';

dotenv.config();

export const ENV = {
  PORT: Number(process.env.PORT ?? 4000),
  DATABASE_URL:
    process.env.DATABASE_URL ??
    'postgresql://postgres:postgres@localhost:5432/quickdrop',
  DATABASE_SSL: process.env.DATABASE_SSL ?? 'auto',
  CORS_ORIGIN: process.env.CORS_ORIGIN ?? '*',
  AUTO_SEED_EMPTY: (process.env.AUTO_SEED_EMPTY ?? 'true') === 'true',
  JWT_SECRET:
    process.env.JWT_SECRET ?? 'quickdrop-dev-hmac-secret-change-in-prod',
  ADMIN_EMAIL: process.env.ADMIN_EMAIL ?? 'admin@quickdrop.in',
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD ?? 'quickdrop-admin',
  REQUIRE_ADMIN_AUTH: (process.env.REQUIRE_ADMIN_AUTH ?? 'true') === 'true',
};
