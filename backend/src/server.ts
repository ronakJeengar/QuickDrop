import { createApp } from './app';
import { ENV } from './config/env';
import { createDbExecutor, createPgPool, runMigrations } from './db/pool';
import { seedQuickDropDatabase } from './db/seed';

async function bootstrap() {
  const pool = createPgPool();
  const db = createDbExecutor(pool);

  await runMigrations(db);
  if (ENV.AUTO_SEED_EMPTY) {
    await seedQuickDropDatabase(db);
  }

  const app = createApp(db);
  const server = app.listen(ENV.PORT, () => {
    console.log(`QuickDrop Backend + CMS/CRM listening on http://localhost:${ENV.PORT}`);
    console.log(`Admin Console: http://localhost:${ENV.PORT}/admin`);
  });

  const shutdown = async () => {
    server.close(async () => {
      await pool.end();
      process.exit(0);
    });
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

bootstrap().catch(err => {
  console.error('Failed to start QuickDrop backend:', err);
  process.exit(1);
});
