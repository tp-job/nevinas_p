import { createHash, timingSafeEqual } from 'crypto';
import type { Request, Response, NextFunction } from 'express';

/** Hash first so timingSafeEqual always gets equal-length buffers. */
const digest = (value: string): Buffer => createHash('sha256').update(value).digest();

/**
 * Guards the routes that write: `Authorization: Bearer <ADMIN_TOKEN>`.
 *
 * Fails closed. With no ADMIN_TOKEN configured the route is switched off rather
 * than left open, so a deploy that forgets the variable is safe.
 */
export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
    const expected = process.env.ADMIN_TOKEN;
    if (!expected) {
        res.status(503).json({ success: false, message: 'This endpoint is disabled' });
        return;
    }

    const [scheme, token] = (req.headers.authorization ?? '').split(' ');
    if (scheme !== 'Bearer' || !token || !timingSafeEqual(digest(token), digest(expected))) {
        res.status(401).json({ success: false, message: 'Unauthorized' });
        return;
    }
    next();
}
