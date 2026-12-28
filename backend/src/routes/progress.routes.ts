import { Router } from 'express';
import { z } from 'zod';

import { dbPool } from '../db/pool';
import { getAuthUserId, requireAuth, type AuthenticatedRequest } from '../middleware/auth';

const router = Router();
router.use(requireAuth);

const monthSchema = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Use YYYY-MM');

interface HabitProgressRow {
  id: string;
  title: string;
  category: 'spiritual' | 'mindfulness' | 'health' | 'study' | 'service';
  duration_months: number;
  completed_this_month: string;
}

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

    const habitBreakdownResult = await dbPool.query<HabitProgressRow>(
      `SELECT
        h.id,
        h.title,
        h.category,
        h.duration_months,
        COUNT(hc.id) AS completed_this_month
       FROM habits h
       LEFT JOIN habit_completions hc
         ON hc.habit_id = h.id
         AND hc.user_id = $1
         AND hc.completed_date BETWEEN $2::date AND $3::date
       WHERE h.user_id = $1 AND h.is_archived = FALSE
       GROUP BY h.id, h.title, h.category, h.duration_months, h.created_at
       ORDER BY h.created_at DESC`,
      [userId, startDate, endDate],
    );

    const habitBreakdown = habitBreakdownResult.rows.map((row) => {
      const completedThisMonth = Number(row.completed_this_month ?? 0);
      const goalThisMonth = daysInMonth;
      const completionRate =
        goalThisMonth > 0
          ? Math.min(100, Math.round((completedThisMonth / goalThisMonth) * 100))
          : 0;
      return {
        id: row.id,
        title: row.title,
        category: row.category,
        durationMonths: Number(row.duration_months),
        completedThisMonth,
        goalThisMonth,
        completionRate,
      };
    });

    const activeHabits = habitBreakdown.length;
    const totalHabitsCompleted = habitBreakdown.reduce(
      (sum, item) => sum + item.completedThisMonth,
      0,
    );

    const totalHabitsPlanned = activeHabits * daysInMonth;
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
        habitBreakdown,
      },
    });
  } catch (err) {
    next(err);
  }
});

export const progressRouter = router;
