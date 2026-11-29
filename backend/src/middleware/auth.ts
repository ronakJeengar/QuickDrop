import crypto from 'node:crypto';
import { NextFunction, Request, Response } from 'express';
import { ENV } from '../config/env';

export interface AuthTokenPayload {
  sub: string;
  role: 'admin' | 'customer';
  phone?: string;
  email?: string;
  exp: number;
}

export interface AuthedRequest extends Request {
  auth?: AuthTokenPayload;
}

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function base64UrlDecode(input: string): string {
  const padLen = (4 - (input.length % 4)) % 4;
  const padded = input.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat(padLen);
  return Buffer.from(padded, 'base64').toString('utf8');
}

/**
 * Signs an HMAC-SHA256 JWT token using Node's built-in crypto module.
 */
export function signAuthToken(
  payload: Omit<AuthTokenPayload, 'exp'>,
  ttlSeconds = 60 * 60 * 24 * 7,
): string {
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const fullPayload: AuthTokenPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const body = base64UrlEncode(JSON.stringify(fullPayload));
  const signature = crypto
    .createHmac('sha256', ENV.JWT_SECRET)
    .update(`${header}.${body}`)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
  return `${header}.${body}.${signature}`;
}

export function verifyAuthToken(token: string): AuthTokenPayload | null {
  const parts = token.trim().split('.');
  if (parts.length !== 3) {
    return null;
  }
  const [header, body, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', ENV.JWT_SECRET)
    .update(`${header}.${body}`)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(base64UrlDecode(body)) as AuthTokenPayload;
    if (typeof parsed.exp !== 'number' || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function extractBearerOrQueryToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  if (typeof req.query.token === 'string' && req.query.token.trim()) {
    return req.query.token.trim();
  }
  return null;
}

export function requireAdminAuth(
  req: AuthedRequest,
  res: Response,
  next: NextFunction,
): void {
  if (!ENV.REQUIRE_ADMIN_AUTH) {
    next();
    return;
  }
  const raw = extractBearerOrQueryToken(req);
  const verified = raw ? verifyAuthToken(raw) : null;
  if (!verified || verified.role !== 'admin') {
    res.status(401).json({
      error: {
        message: 'Admin authentication required',
        code: 'UNAUTHORIZED',
      },
    });
    return;
  }
  req.auth = verified;
  next();
}

export function optionalCustomerAuth(
  req: AuthedRequest,
  _res: Response,
  next: NextFunction,
): void {
  const raw = extractBearerOrQueryToken(req);
  const verified = raw ? verifyAuthToken(raw) : null;
  if (verified) {
    req.auth = verified;
  }
  next();
}

/**
 * In-memory sliding window rate limiter to protect REST endpoints.
 */
export function createRateLimiter(options: {
  windowMs: number;
  maxRequests: number;
}) {
  const hits = new Map<string, { count: number; resetAt: number }>();
  const timer = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits.entries()) {
      if (entry.resetAt <= now) {
        hits.delete(key);
      }
    }
  }, options.windowMs);
  timer.unref();

  return (req: Request, res: Response, next: NextFunction) => {
    const key = req.ip || 'global';
    const now = Date.now();
    const current = hits.get(key);
    if (!current || current.resetAt <= now) {
      hits.set(key, { count: 1, resetAt: now + options.windowMs });
      next();
      return;
    }
    if (current.count >= options.maxRequests) {
      res.status(429).json({
        error: {
          message: 'Too many requests, please retry shortly',
          code: 'RATE_LIMITED',
        },
      });
      return;
    }
    current.count += 1;
    next();
  };
}
