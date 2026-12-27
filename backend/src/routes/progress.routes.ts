import { Router } from 'express';
import { z } from 'zod';

import { dbPool } from '../db/pool';
import { getAuthUserId, requireAuth, type AuthenticatedRequest } from '../middleware/auth';

const router = Router();
router.use(requireAuth);

const monthSchema = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Use YYYY-MM');

router.get('/monthly', async (req: AuthenticatedRequest, res, next) => {
  try {
    const userId = getAuthUserId(req);
    const defaultMonth = new Date().toISOString().slice(0, 7);
    const monthKey = monthSchema.parse(
      typeof req.query.month === 'string' ? req.query.month : defaultMonth,
    );

    const [yearStr, monthStr] = monthKey.split('-');
    const year = Number(yearStr);
    const month = Number(monthStr);
    const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
    const startDate = `${monthKey}-01`;
    const endDate = `${monthKey}-${String(daysInMonth).padStart(2, '0')}`;

    const habitResult = await dbPool.query<{ count: string }>(
      'SELECT COUNT(*) AS count FROM habits WHERE user_id = $1 AND is_archived = FALSE',
      [userId],
    );
    const activeHabits = Number(habitResult.rows[0]?.count ?? 0);

    const completionResult = await dbPool.query<{ total: string }>(
      `SELECT COUNT(*) AS total
       FROM habit_completions
       WHERE user_id = $1 AND completed_date BETWEEN $2::date AND $3::date`,
      [userId, startDate, endDate],
    );
    const totalHabitsCompleted = Number(completionResult.rows[0]?.total ?? 0);

    const now = new Date();
    const elapsedDays =
      monthKey === now.toISOString().slice(0, 7)
        ? now.getUTCDate()
        : daysInMonth;
    const totalHabitsPlanned = activeHabits * elapsedDays;
    const completionRate =
      totalHabitsPlanned > 0
        ? Math.min(100, Math.round((totalHabitsCompleted / totalHabitsPlanned) * 100))
        : 0;

    const meditationResult = await dbPool.query<{ total_seconds: string }>(
      `SELECT COALESCE(SUM(duration_seconds), 0) AS total_seconds
       FROM meditation_sessions
       WHERE user_id = $1 AND completed_at >= $2::timestamptz AND completed_at <= $3::timestamptz`,
      [userId, `${startDate}T00:00:00.000Z`, `${endDate}T23:59:59.999Z`],
    );
    const totalMeditationMinutes = Math.round(
      Number(meditationResult.rows[0]?.total_seconds ?? 0) / 60,
    );

    const streakResult = await dbPool.query<{ d: string }>(
      `SELECT DISTINCT TO_CHAR(completed_date, 'YYYY-MM-DD') AS d
       FROM habit_completions
       WHERE user_id = $1
       ORDER BY d DESC
       LIMIT 60`,
      [userId],
    );
    const dateSet = new Set(streakResult.rows.map((r) => r.d));
    let streakDays = 0;
    const cursor = new Date();
    for (let i = 0; i < 60; i++) {
      const key = cursor.toISOString().slice(0, 10);
      if (dateSet.has(key)) {
        streakDays++;
      } else if (i > 0) {
        break;
      }
      cursor.setUTCDate(cursor.getUTCDate() - 1);
    }

    res.json({
      summary: {
        monthKey,
        totalHabitsPlanned,
        totalHabitsCompleted,
        completionRate,
        totalMeditationMinutes,
        streakDays,
      },
    });
  } catch (err) {
    next(err);
  }
});

export const progressRouter = router;
