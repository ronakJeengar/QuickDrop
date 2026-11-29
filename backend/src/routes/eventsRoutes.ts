import { Router } from 'express';
import { paramStr } from '../middleware/errorHandler';
import { requireAdminAuth } from '../middleware/auth';
import { quickDropEvents, QuickDropRealtimeEvent } from '../services/eventBus';

/**
 * Server-Sent Events (SSE) streams for live Web Admin dashboard & mobile order telemetry.
 */
export function createEventsRouter(): Router {
  const router = Router();

  router.get('/admin', requireAdminAuth, (req, res) => {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    });

    const writeEvent = (payload: unknown) => {
      res.write(`data: ${JSON.stringify(payload)}\n\n`);
    };

    writeEvent({
      type: 'connected',
      channel: 'admin',
      timestamp: new Date().toISOString(),
    });

    const onAdminEvent = (event: QuickDropRealtimeEvent) => writeEvent(event);
    quickDropEvents.on('admin_event', onAdminEvent);

    const heartbeat = setInterval(() => {
      res.write(': heartbeat\n\n');
    }, 25000);
    heartbeat.unref();

    req.on('close', () => {
      clearInterval(heartbeat);
      quickDropEvents.off('admin_event', onAdminEvent);
    });
  });

  router.get('/orders/:id', (req, res) => {
    const orderId = paramStr(req.params.id);
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    });

    const writeEvent = (payload: unknown) => {
      res.write(`data: ${JSON.stringify(payload)}\n\n`);
    };

    writeEvent({
      type: 'connected',
      orderId,
      timestamp: new Date().toISOString(),
    });

    const channel = `order:${orderId}`;
    const onOrderEvent = (event: QuickDropRealtimeEvent) => writeEvent(event);
    quickDropEvents.on(channel, onOrderEvent);

    const heartbeat = setInterval(() => {
      res.write(': heartbeat\n\n');
    }, 25000);
    heartbeat.unref();

    req.on('close', () => {
      clearInterval(heartbeat);
      quickDropEvents.off(channel, onOrderEvent);
    });
  });

  return router;
}
