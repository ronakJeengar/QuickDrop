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

function sanitizeSslConnectionString(
  connectionString: string,
  useSsl: boolean,
): string {
  if (!useSsl) {
    return connectionString;
  }
  try {
    const parsed = new URL(connectionString);
    // pg-connection-string overwrites Pool's `ssl` option if `sslmode` is present in the URL.
    // Removing `sslmode` lets `ssl: { rejectUnauthorized: false }` apply cleanly across Neon/Supabase/Render.
    if (parsed.searchParams.get('sslmode') !== 'verify-full') {
      parsed.searchParams.delete('sslmode');
    }
    return parsed.toString();
  } catch {
    return connectionString;
  }
}

export function createPgPool(connectionString = ENV.DATABASE_URL): Pool {
  const useSsl = shouldUseSsl(connectionString);
  return new Pool({
    connectionString: sanitizeSslConnectionString(connectionString, useSsl),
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
