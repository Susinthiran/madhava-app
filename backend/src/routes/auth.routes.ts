import crypto from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';

import { dbPool } from '../db/pool';
import { getAuthUserId, requireAuth, type AuthenticatedRequest } from '../middleware/auth';
import { hashPassword, verifyPassword } from '../utils/password';
import {
  hashToken,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../utils/tokens';

const router = Router();

const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().toLowerCase().email().max(190),
  password: z.string().min(8).max(128),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(190),
  password: z.string().min(1).max(128),
});

const refreshSchema = z.object({
  refreshToken: z.string().min(10).max(2048),
});

const preferencesSchema = z.object({
  themeMode: z.enum(['dark', 'light', 'system']).optional(),
  hapticsEnabled: z.boolean().optional(),
  notificationsEnabled: z.boolean().optional(),
});

interface UserRow {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  theme_mode: 'dark' | 'light' | 'system';
  haptics_enabled: boolean;
  notifications_enabled: boolean;
}

interface RefreshRow {
  id: string;
  user_id: string;
  expires_at: Date;
  revoked_at: Date | null;
}

function serializeUser(row: UserRow) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    preferences: {
      themeMode: row.theme_mode,
      hapticsEnabled: row.haptics_enabled,
      notificationsEnabled: row.notifications_enabled,
    },
  };
}

async function issueTokenPair(userId: string) {
  const tokenId = crypto.randomUUID();
  const accessToken = signAccessToken(userId);
  const { token: refreshToken, expiresAt } = signRefreshToken(userId, tokenId);
  const tokenHash = hashToken(refreshToken);

  await dbPool.query(
    'INSERT INTO refresh_tokens (id, user_id, token_hash, expires_at) VALUES ($1, $2, $3, $4)',
    [tokenId, userId, tokenHash, expiresAt],
  );

  return { accessToken, refreshToken };
}

router.post('/register', async (req, res, next) => {
  try {
    const input = registerSchema.parse(req.body);
    const existing = await dbPool.query(
      'SELECT id FROM users WHERE email = $1 LIMIT 1',
      [input.email],
    );
    if (existing.rows.length > 0) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const userId = crypto.randomUUID();
    const passwordHash = await hashPassword(input.password);

    await dbPool.query(
      'INSERT INTO users (id, name, email, password_hash) VALUES ($1, $2, $3, $4)',
      [userId, input.name, input.email, passwordHash],
    );

    const tokens = await issueTokenPair(userId);
    res.status(201).json({
      ...tokens,
      user: {
        id: userId,
        name: input.name,
        email: input.email,
        preferences: {
          themeMode: 'dark',
          hapticsEnabled: true,
          notificationsEnabled: false,
        },
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const input = loginSchema.parse(req.body);
    const result = await dbPool.query<UserRow>(
      'SELECT id, name, email, password_hash, theme_mode, haptics_enabled, notifications_enabled FROM users WHERE email = $1 LIMIT 1',
      [input.email],
    );
    const user = result.rows[0];
    if (!user || !(await verifyPassword(input.password, user.password_hash))) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const tokens = await issueTokenPair(user.id);
    res.json({
      ...tokens,
      user: serializeUser(user),
    });
  } catch (err) {
    next(err);
  }
});

router.post('/refresh', async (req, res, next) => {
  try {
    const { refreshToken } = refreshSchema.parse(req.body);
    let payload;
    try {
      payload = verifyRefreshToken(refreshToken);
    } catch {
      res.status(401).json({ error: 'Invalid or expired refresh token.' });
      return;
    }

    const tokenHash = hashToken(refreshToken);
    const result = await dbPool.query<RefreshRow>(
      'SELECT id, user_id, expires_at, revoked_at FROM refresh_tokens WHERE token_hash = $1 LIMIT 1',
      [tokenHash],
    );
    const stored = result.rows[0];
    if (
      !stored ||
      stored.revoked_at !== null ||
      new Date(stored.expires_at).getTime() <= Date.now() ||
      stored.user_id !== payload.sub
    ) {
      res.status(401).json({ error: 'Refresh token is revoked or expired.' });
      return;
    }

    await dbPool.query(
      'UPDATE refresh_tokens SET revoked_at = NOW() WHERE id = $1',
      [stored.id],
    );
    const tokens = await issueTokenPair(stored.user_id);
    res.json(tokens);
  } catch (err) {
    next(err);
  }
});

router.post('/logout', async (req, res, next) => {
  try {
    const parsed = refreshSchema.safeParse(req.body);
    if (parsed.success) {
      const tokenHash = hashToken(parsed.data.refreshToken);
      await dbPool.query(
        'UPDATE refresh_tokens SET revoked_at = NOW() WHERE token_hash = $1 AND revoked_at IS NULL',
        [tokenHash],
      );
    }
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.get('/me', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const userId = getAuthUserId(req);
    const result = await dbPool.query<UserRow>(
      'SELECT id, name, email, password_hash, theme_mode, haptics_enabled, notifications_enabled FROM users WHERE id = $1 LIMIT 1',
      [userId],
    );
    const user = result.rows[0];
    if (!user) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    res.json({ user: serializeUser(user) });
  } catch (err) {
    next(err);
  }
});

router.patch(
  '/preferences',
  requireAuth,
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const userId = getAuthUserId(req);
      const input = preferencesSchema.parse(req.body);
      const updates: string[] = [];
      const values: (string | boolean)[] = [];

      if (input.themeMode !== undefined) {
        values.push(input.themeMode);
        updates.push(`theme_mode = $${values.length}`);
      }
      if (input.hapticsEnabled !== undefined) {
        values.push(input.hapticsEnabled);
        updates.push(`haptics_enabled = $${values.length}`);
      }
      if (input.notificationsEnabled !== undefined) {
        values.push(input.notificationsEnabled);
        updates.push(`notifications_enabled = $${values.length}`);
      }

      if (updates.length > 0) {
        updates.push('updated_at = NOW()');
        values.push(userId);
        await dbPool.query(
          `UPDATE users SET ${updates.join(', ')} WHERE id = $${values.length}`,
          values,
        );
      }

      const result = await dbPool.query<UserRow>(
        'SELECT id, name, email, password_hash, theme_mode, haptics_enabled, notifications_enabled FROM users WHERE id = $1 LIMIT 1',
        [userId],
      );
      const user = result.rows[0];
      if (!user) {
        res.status(404).json({ error: 'User not found.' });
        return;
      }
      res.json({ user: serializeUser(user) });
    } catch (err) {
      next(err);
    }
  },
);

export const authRouter = router;
