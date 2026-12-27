import type { NextFunction, Request, Response } from 'express';

import { verifyAccessToken } from '../utils/tokens';

export interface AuthenticatedRequest extends Request {
  userId?: string;
}

export function getAuthUserId(req: AuthenticatedRequest): string {
  if (!req.userId) {
    throw new Error('Missing authenticated user context');
  }
  return req.userId;
}

export function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    res.status(401).json({ error: 'Authentication token missing.' });
    return;
  }

  try {
    const payload = verifyAccessToken(token);
    req.userId = payload.sub;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired access token.' });
  }
}
