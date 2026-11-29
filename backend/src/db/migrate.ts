import { createDbExecutor, createPgPool, runMigrations } from './pool';

async function main() {
  const pool = createPgPool();
  const db = createDbExecutor(pool);
  try {
    await runMigrations(db);
    console.log('✓ PostgreSQL schema migrated successfully.');
  } finally {
    await pool.end();
  }
}

main().catch(err => {
  console.error('Migration failed:', err);
  process.exit(1);
});
