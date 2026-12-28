import crypto from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';

import { dbPool } from '../db/pool';
import { getAuthUserId, requireAuth, type AuthenticatedRequest } from '../middleware/auth';

const router = Router();
router.use(requireAuth);

const sessionIdSchema = z.string().uuid();

const createSessionSchema = z.object({
  durationSeconds: z.number().int().min(10).max(14400),
  audioTitle: z.string().trim().max(120).optional(),
  note: z.string().trim().max(300).optional(),
  completedAt: z.string().datetime().optional(),
});

interface SessionRow {
  id: string;
  duration_seconds: number;
  audio_title: string | null;
  note: string | null;
  completed_at: Date;
}

function serializeSession(row: SessionRow) {
  return {
    id: row.id,
    durationSeconds: Number(row.duration_seconds),
    audioTitle: row.audio_title ?? undefined,
    note: row.note ?? undefined,
    completedAt: new Date(row.completed_at).toISOString(),
  };
}

router.get('/sessions', async (req: AuthenticatedRequest, res, next) => {
  try {
    const userId = getAuthUserId(req);
    const result = await dbPool.query<SessionRow>(
      `SELECT id, duration_seconds, audio_title, note, completed_at
       FROM meditation_sessions
       WHERE user_id = $1
       ORDER BY completed_at DESC
       LIMIT 100`,
      [userId],
    );
    res.json({ sessions: result.rows.map(serializeSession) });
  } catch (err) {
    next(err);
  }
});

router.post('/sessions', async (req: AuthenticatedRequest, res, next) => {
  try {
    const userId = getAuthUserId(req);
    const input = createSessionSchema.parse(req.body);
    const id = crypto.randomUUID();
    const completedAt = input.completedAt ? new Date(input.completedAt) : new Date();

    await dbPool.query(
      `INSERT INTO meditation_sessions
        (id, user_id, duration_seconds, audio_title, note, completed_at)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        id,
        userId,
        input.durationSeconds,
        input.audioTitle ?? null,
        input.note ?? null,
        completedAt,
      ],
    );

    res.status(201).json({
      session: {
        id,
        durationSeconds: input.durationSeconds,
        audioTitle: input.audioTitle,
        note: input.note,
        completedAt: completedAt.toISOString(),
      },
    });
  } catch (err) {
    next(err);
  }
});

router.delete('/sessions/:id', async (req: AuthenticatedRequest, res, next) => {
  try {
    const userId = getAuthUserId(req);
    const sessionId = sessionIdSchema.parse(req.params.id);
    const result = await dbPool.query(
      'DELETE FROM meditation_sessions WHERE id = $1 AND user_id = $2',
      [sessionId, userId],
    );
    if ((result.rowCount ?? 0) === 0) {
      res.status(404).json({ error: 'Meditation session not found.' });
      return;
    }
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export const meditationRouter = router;
