import path from 'node:path';
import cors from 'cors';
import express from 'express';
import { ENV } from './config/env';
import { DbExecutor } from './db/pool';
import { createRateLimiter, requireAdminAuth } from './middleware/auth';
import { errorHandler } from './middleware/errorHandler';
import { CmsRepository } from './repositories/CmsRepository';
import { CrmRepository } from './repositories/CrmRepository';
import { createAdminAuthRouter } from './routes/adminAuthRoutes';
import { createCmsRouter } from './routes/cmsRoutes';
import { createCrmRouter } from './routes/crmRoutes';
import { createEventsRouter } from './routes/eventsRoutes';
import { createStorefrontRouter } from './routes/storefrontRoutes';
import { createUploadRouter } from './routes/uploadRoutes';

export function createApp(db: DbExecutor) {
  const app = express();
  app.set('trust proxy', 1);
  const cmsRepo = new CmsRepository(db);
  const crmRepo = new CrmRepository(db);

  app.use(cors({ origin: ENV.CORS_ORIGIN }));
  app.use(express.json({ limit: '2mb' }));
  app.use(
    '/api',
    createRateLimiter({ windowMs: 60_000, maxRequests: 240 }),
  );

  app.get('/api/health', async (_req, res) => {
    try {
      await db.query('SELECT 1');
      res.json({
        status: 'ok',
        service: 'quickdrop-backend',
        database: 'postgresql',
        timestamp: new Date().toISOString(),
      });
    } catch (err) {
      res.status(503).json({
        status: 'degraded',
        database: 'disconnected',
        message: err instanceof Error ? err.message : 'DB unreachable',
      });
    }
  });

  const uploadsDir = path.resolve(__dirname, '../public/uploads');
  app.use('/uploads', express.static(uploadsDir));

  app.use('/api/admin', createAdminAuthRouter());
  app.use('/api/events', createEventsRouter());
  app.use('/api/v1', createStorefrontRouter(cmsRepo, crmRepo));
  app.use('/api/cms', requireAdminAuth, createUploadRouter(uploadsDir));
  app.use('/api/cms', requireAdminAuth, createCmsRouter(cmsRepo));
  app.use('/api/crm', requireAdminAuth, createCrmRouter(crmRepo));

  const adminPublicDir = path.resolve(__dirname, '../public/admin');
  app.use('/admin', express.static(adminPublicDir));
  app.get('/', (_req, res) => {
    res.redirect('/admin');
  });

  app.use(errorHandler);
  return app;
}
