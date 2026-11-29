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

export function createPgPool(connectionString = ENV.DATABASE_URL): Pool {
  return new Pool({
    connectionString,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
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
