import crypto from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';

import { dbPool } from '../db/pool';
import { getAuthUserId, requireAuth, type AuthenticatedRequest } from '../middleware/auth';

const router = Router();
router.use(requireAuth);

const habitIdSchema = z.string().uuid();
const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format');

const createHabitSchema = z.object({
  title: z.string().trim().min(2).max(80),
  description: z.string().trim().max(300).optional(),
  category: z.enum(['spiritual', 'mindfulness', 'health', 'study', 'service']),
  durationMonths: z.number().int().min(1).max(24),
  frequency: z.enum(['daily', 'weekdays', 'weekends']).default('daily'),
  reminderTime: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use HH:MM 24h format')
    .optional(),
});

const updateHabitSchema = createHabitSchema.partial().extend({
  isArchived: z.boolean().optional(),
});

const toggleSchema = z.object({
  date: dateSchema.optional(),
  tzOffsetMinutes: z.number().int().min(-840).max(840).optional(),
});

function getLocalIsoDate(tzOffsetMinutes = 0): string {
  // JS getTimezoneOffset() returns UTC - local in minutes (e.g., IST +05:30 => -330)
  const localMs = Date.now() - tzOffsetMinutes * 60_000;
  return new Date(localMs).toISOString().slice(0, 10);
}

interface HabitRow {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  category: 'spiritual' | 'mindfulness' | 'health' | 'study' | 'service';
  duration_months: number;
  frequency: 'daily' | 'weekdays' | 'weekends';
  reminder_time: string | null;
  is_archived: boolean;
  created_at: Date;
  completed_today?: boolean;
  completion_count?: string | number;
}

function serializeHabit(row: HabitRow) {
  return {
    id: row.id,
    title: row.title,
    description: row.description ?? undefined,
    category: row.category,
    durationMonths: Number(row.duration_months),
    frequency: row.frequency,
    reminderTime: row.reminder_time ?? undefined,
    isArchived: Boolean(row.is_archived),
    createdAt: new Date(row.created_at).toISOString(),
    completedToday: Boolean(row.completed_today),
    completionCount:
      row.completion_count !== undefined ? Number(row.completion_count) : undefined,
  };
}

function getTodayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

router.get('/', async (req: AuthenticatedRequest, res, next) => {
  try {
    const userId = getAuthUserId(req);
    const rawDate = typeof req.query.date === 'string' ? req.query.date : getTodayIsoDate();
    const targetDate = dateSchema.parse(rawDate);

    const result = await dbPool.query<HabitRow>(
      `SELECT h.*,
        EXISTS(
          SELECT 1 FROM habit_completions hc
          WHERE hc.habit_id = h.id AND hc.user_id = $1 AND hc.completed_date = $2::date
        ) AS completed_today,
        (
          SELECT COUNT(*) FROM habit_completions hc2
          WHERE hc2.habit_id = h.id AND hc2.user_id = $1
        ) AS completion_count
      FROM habits h
      WHERE h.user_id = $1 AND h.is_archived = FALSE
      ORDER BY h.created_at DESC`,
      [userId, targetDate],
    );

    res.json({ date: targetDate, habits: result.rows.map(serializeHabit) });
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req: AuthenticatedRequest, res, next) => {
  try {
    const userId = getAuthUserId(req);
    const input = createHabitSchema.parse(req.body);
    const habitId = crypto.randomUUID();

    const result = await dbPool.query<HabitRow>(
      `INSERT INTO habits
        (id, user_id, title, description, category, duration_months, frequency, reminder_time)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [
        habitId,
        userId,
        input.title,
        input.description ?? null,
        input.category,
        input.durationMonths,
        input.frequency,
        input.reminderTime ?? null,
      ],
    );

    const created = result.rows[0];
    res.status(201).json({ habit: created ? serializeHabit(created) : null });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req: AuthenticatedRequest, res, next) => {
  try {
    const userId = getAuthUserId(req);
    const habitId = habitIdSchema.parse(req.params.id);
    const today = getTodayIsoDate();

    const result = await dbPool.query<HabitRow>(
      `SELECT h.*,
        EXISTS(
          SELECT 1 FROM habit_completions hc
          WHERE hc.habit_id = h.id AND hc.user_id = $1 AND hc.completed_date = $2::date
        ) AS completed_today,
        (
          SELECT COUNT(*) FROM habit_completions hc2
          WHERE hc2.habit_id = h.id AND hc2.user_id = $1
        ) AS completion_count
      FROM habits h
      WHERE h.id = $3 AND h.user_id = $1
      LIMIT 1`,
      [userId, today, habitId],
    );

    const habit = result.rows[0];
    if (!habit) {
      res.status(404).json({ error: 'Habit not found.' });
      return;
    }

    const completedRows = await dbPool.query<{ d: string }>(
      `SELECT TO_CHAR(completed_date, 'YYYY-MM-DD') AS d
       FROM habit_completions
       WHERE habit_id = $1 AND user_id = $2
       ORDER BY completed_date ASC`,
      [habitId, userId],
    );

    res.json({
      habit: {
        ...serializeHabit(habit),
        completedDates: completedRows.rows.map((row) => row.d),
      },
    });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id', async (req: AuthenticatedRequest, res, next) => {
  try {
    const userId = getAuthUserId(req);
    const habitId = habitIdSchema.parse(req.params.id);
    const input = updateHabitSchema.parse(req.body);

    const updates: string[] = [];
    const values: (string | number | boolean | null)[] = [];

    if (input.title !== undefined) {
      values.push(input.title);
      updates.push(`title = $${values.length}`);
    }
    if (input.description !== undefined) {
      values.push(input.description);
      updates.push(`description = $${values.length}`);
    }
    if (input.category !== undefined) {
      values.push(input.category);
      updates.push(`category = $${values.length}`);
    }
    if (input.durationMonths !== undefined) {
      values.push(input.durationMonths);
      updates.push(`duration_months = $${values.length}`);
    }
    if (input.frequency !== undefined) {
      values.push(input.frequency);
      updates.push(`frequency = $${values.length}`);
    }
    if (input.reminderTime !== undefined) {
      values.push(input.reminderTime);
      updates.push(`reminder_time = $${values.length}`);
    }
    if (input.isArchived !== undefined) {
      values.push(input.isArchived);
      updates.push(`is_archived = $${values.length}`);
    }

    let habit: HabitRow | undefined;
    if (updates.length > 0) {
      updates.push('updated_at = NOW()');
      values.push(habitId, userId);
      const result = await dbPool.query<HabitRow>(
        `UPDATE habits SET ${updates.join(', ')}
         WHERE id = $${values.length - 1} AND user_id = $${values.length}
         RETURNING *`,
        values,
      );
      habit = result.rows[0];
    } else {
      const result = await dbPool.query<HabitRow>(
        'SELECT * FROM habits WHERE id = $1 AND user_id = $2 LIMIT 1',
        [habitId, userId],
      );
      habit = result.rows[0];
    }

    if (!habit) {
      res.status(404).json({ error: 'Habit not found.' });
      return;
    }

    res.json({ habit: serializeHabit(habit) });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req: AuthenticatedRequest, res, next) => {
  try {
    const userId = getAuthUserId(req);
    const habitId = habitIdSchema.parse(req.params.id);
    const result = await dbPool.query(
      'DELETE FROM habits WHERE id = $1 AND user_id = $2',
      [habitId, userId],
    );
    if ((result.rowCount ?? 0) === 0) {
      res.status(404).json({ error: 'Habit not found.' });
      return;
    }
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/toggle', async (req: AuthenticatedRequest, res, next) => {
  try {
    const userId = getAuthUserId(req);
    const habitId = habitIdSchema.parse(req.params.id);
    const body = toggleSchema.parse(req.body ?? {});
    const todayForUser = getLocalIsoDate(body.tzOffsetMinutes ?? 0);
    const targetDate = body.date ?? todayForUser;

    // Server-side rule: Only today's date may be checked or unchecked
    if (targetDate !== todayForUser) {
      res.status(400).json({
        error: 'Only today can be marked completed. Past and future dates are locked.',
      });
      return;
    }

    const habitCheck = await dbPool.query(
      'SELECT id FROM habits WHERE id = $1 AND user_id = $2 LIMIT 1',
      [habitId, userId],
    );
    if (habitCheck.rows.length === 0) {
      res.status(404).json({ error: 'Habit not found.' });
      return;
    }

    const existing = await dbPool.query(
      'SELECT id FROM habit_completions WHERE habit_id = $1 AND user_id = $2 AND completed_date = $3::date LIMIT 1',
      [habitId, userId, targetDate],
    );

    let completed = false;
    if (existing.rows.length > 0) {
      await dbPool.query(
        'DELETE FROM habit_completions WHERE habit_id = $1 AND user_id = $2 AND completed_date = $3::date',
        [habitId, userId, targetDate],
      );
      completed = false;
    } else {
      await dbPool.query(
        'INSERT INTO habit_completions (id, user_id, habit_id, completed_date) VALUES ($1, $2, $3, $4::date)',
        [crypto.randomUUID(), userId, habitId, targetDate],
      );
      completed = true;
    }

    res.json({ habitId, date: targetDate, completed });
  } catch (err) {
    next(err);
  }
});

export const habitsRouter = router;
