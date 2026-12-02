import fs from 'node:fs';
import path from 'node:path';
import { Pool, QueryResult, QueryResultRow } from 'pg';
import { ENV } from '../config/env';

export interface DbClient {
  query<T extends QueryResultRow = QueryResultRow>(
    text: string,
    params?: unknown[],
  ): Promise<QueryResult<T>>;
}

export interface DbExecutor extends DbClient {
  withTransaction<R>(fn: (client: DbClient) => Promise<R>): Promise<R>;
}

function shouldUseSsl(connectionString: string): boolean {
  const mode = ENV.DATABASE_SSL.toLowerCase();
  if (mode === 'true' || mode === 'require') {
    return true;
  }
  if (mode === 'false' || mode === 'disable') {
    return false;
  }
  if (/sslmode=(require|verify-ca|verify-full|no-verify)/i.test(connectionString)) {
    return true;
  }
  return !/(?:\/\/|@)(localhost|127\.0\.0\.1|postgres)(:|\/|$)/i.test(
    connectionString,
  );
}

export function createPgPool(connectionString = ENV.DATABASE_URL): Pool {
  const useSsl = shouldUseSsl(connectionString);
  return new Pool({
    connectionString,
    ssl: useSsl ? { rejectUnauthorized: false } : undefined,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 15000,
  });
}

export function createDbExecutor(pool: Pool): DbExecutor {
  return {
    query<T extends QueryResultRow = QueryResultRow>(
      text: string,
      params?: unknown[],
    ) {
      return pool.query<T>(text, params);
    },

    async withTransaction<R>(fn: (client: DbClient) => Promise<R>): Promise<R> {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        const result = await fn(client);
        await client.query('COMMIT');
        return result;
      } catch (err) {
        await client.query('ROLLBACK');
        throw err;
      } finally {
        client.release();
      }
    },
  };
}

export async function runMigrations(db: DbClient): Promise<void> {
  const schemaPath = path.resolve(__dirname, 'schema.sql');
  const sql = fs.readFileSync(schemaPath, 'utf8');
  await db.query(sql);
}
