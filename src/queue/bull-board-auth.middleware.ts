import { createHash, timingSafeEqual } from 'crypto';
import type { Request, Response, NextFunction } from 'express';

// Comparación en tiempo constante (el hash iguala las longitudes)
function safeEqual(a: string, b: string): boolean {
  const digest = (value: string) => createHash('sha256').update(value).digest();
  return timingSafeEqual(digest(a), digest(b));
}

/**
 * HTTP Basic Auth para Bull Board (/admin/queues).
 * Sin BULL_BOARD_USER y BULL_BOARD_PASSWORD el panel queda desactivado.
 */
export function bullBoardAuth(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const user = process.env.BULL_BOARD_USER;
  const password = process.env.BULL_BOARD_PASSWORD;

  if (!user || !password) {
    res.status(404).end();
    return;
  }

  const [scheme, encoded] = (req.headers.authorization ?? '').split(' ');
  if (scheme === 'Basic' && encoded) {
    const received = Buffer.from(encoded, 'base64').toString('utf8');
    if (safeEqual(received, `${user}:${password}`)) {
      next();
      return;
    }
  }

  res.setHeader('WWW-Authenticate', 'Basic realm="Bull Board"');
  res.status(401).end();
}
