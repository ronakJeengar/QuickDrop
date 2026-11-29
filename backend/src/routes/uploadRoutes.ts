import fs from 'node:fs/promises';
import path from 'node:path';
import { Router } from 'express';
import { z } from 'zod';
import { asyncRoute, HttpError } from '../middleware/errorHandler';

const UploadImageSchema = z.object({
  filename: z.string().min(1).max(120),
  dataUrl: z.string().min(10),
});

const MIME_TO_EXT: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/webp': 'webp',
};

const MAX_BYTES = 1_500_000;

export function createUploadRouter(uploadsDir: string): Router {
  const router = Router();

  router.post(
    '/upload-image',
    asyncRoute(async (req, res) => {
      const parsed = UploadImageSchema.parse(req.body);
      const match = /^data:(image\/[a-zA-Z+]+);base64,([A-Za-z0-9+/=]+)$/.exec(
        parsed.dataUrl.trim(),
      );
      if (!match) {
        throw new HttpError(400, 'Expected valid base64 PNG/JPG/WEBP data URL');
      }
      const mime = match[1].toLowerCase();
      const ext = MIME_TO_EXT[mime];
      if (!ext) {
        throw new HttpError(400, 'Only PNG, JPEG, and WEBP images allowed');
      }

      const buffer = Buffer.from(match[2], 'base64');
      if (buffer.byteLength === 0 || buffer.byteLength > MAX_BYTES) {
        throw new HttpError(400, 'Image exceeds 1.5 MB limit');
      }

      const cleanStem = path
        .basename(parsed.filename, path.extname(parsed.filename))
        .replace(/[^a-zA-Z0-9_-]+/g, '-')
        .slice(0, 40);
      const outName = `${cleanStem || 'img'}-${Date.now()}.${ext}`;
      await fs.mkdir(uploadsDir, { recursive: true });
      await fs.writeFile(path.join(uploadsDir, outName), buffer);

      res.status(201).json({
        data: {
          filename: outName,
          url: `/uploads/${outName}`,
          bytes: buffer.byteLength,
        },
      });
    }),
  );

  return router;
}
