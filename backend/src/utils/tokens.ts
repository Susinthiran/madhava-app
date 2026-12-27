import crypto from 'node:crypto';
import jwt, { type SignOptions } from 'jsonwebtoken';

import { env } from '../config/env';

export interface AccessTokenPayload {
  sub: string;
  type: 'access';
}

export interface RefreshTokenPayload {
  sub: string;
  jti: string;
  type: 'refresh';
}

export function signAccessToken(userId: string): string {
  const payload: AccessTokenPayload = { sub: userId, type: 'access' };
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRES_IN as SignOptions['expiresIn'],
    algorithm: 'HS256',
  });
}

export function signRefreshToken(userId: string, tokenId: string): {
  token: string;
  expiresAt: Date;
} {
  const payload: RefreshTokenPayload = {
    sub: userId,
    jti: tokenId,
    type: 'refresh',
  };
  const expiresInSeconds = env.JWT_REFRESH_DAYS * 24 * 60 * 60;
  const token = jwt.sign(payload, env.JWT_REFRESH_SECRET, {
    expiresIn: expiresInSeconds,
    algorithm: 'HS256',
  });
  const expiresAt = new Date(Date.now() + expiresInSeconds * 1000);
  return { token, expiresAt };
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET, {
    algorithms: ['HS256'],
  });
  if (
    typeof decoded !== 'object' ||
    decoded === null ||
    decoded.type !== 'access' ||
    typeof decoded.sub !== 'string'
  ) {
    throw new Error('Invalid access token payload');
  }
  return decoded as AccessTokenPayload;
}

export function verifyRefreshToken(token: string): RefreshTokenPayload {
  const decoded = jwt.verify(token, env.JWT_REFRESH_SECRET, {
    algorithms: ['HS256'],
  });
  if (
    typeof decoded !== 'object' ||
    decoded === null ||
    decoded.type !== 'refresh' ||
    typeof decoded.sub !== 'string' ||
    typeof decoded.jti !== 'string'
  ) {
    throw new Error('Invalid refresh token payload');
  }
  return decoded as RefreshTokenPayload;
}

/**
 * Store only SHA-256 hash of refresh tokens in MySQL so DB reads
 * cannot be replayed as valid bearer tokens.
 */
export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}
