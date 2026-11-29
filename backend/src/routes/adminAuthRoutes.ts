import { Router } from 'express';
import { z } from 'zod';
import { ENV } from '../config/env';
import {
  AuthedRequest,
  requireAdminAuth,
  signAuthToken,
} from '../middleware/auth';

const AdminLoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(4),
});

export function createAdminAuthRouter(): Router {
  const router = Router();

  router.post('/login', (req, res) => {
    const parsed = AdminLoginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: { message: 'Valid admin email and password required' },
      });
      return;
    }

    const emailOk =
      parsed.data.email.trim().toLowerCase() === ENV.ADMIN_EMAIL.toLowerCase();
    const passOk = parsed.data.password === ENV.ADMIN_PASSWORD;

    if (!emailOk || !passOk) {
      res.status(401).json({
        error: { message: 'Invalid admin credentials', code: 'INVALID_CREDENTIALS' },
      });
      return;
    }

    const token = signAuthToken({
      sub: 'admin-ops-1',
      role: 'admin',
      email: ENV.ADMIN_EMAIL,
    });

    res.json({
      data: {
        token,
        admin: {
          id: 'admin-ops-1',
          email: ENV.ADMIN_EMAIL,
          name: 'QuickDrop Ops Admin',
          role: 'admin',
        },
      },
    });
  });

  router.get('/me', requireAdminAuth, (req: AuthedRequest, res) => {
    res.json({
      data: {
        id: req.auth?.sub ?? 'admin-ops-1',
        email: req.auth?.email ?? ENV.ADMIN_EMAIL,
        role: 'admin',
      },
    });
  });

  return router;
}
