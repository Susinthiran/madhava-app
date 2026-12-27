/**
 * Stage 1 SQLite Schema Blueprint & Parameterized Query Contract.
 *
 * Security rule: All future SQL queries MUST use bound parameter placeholders (`?`).
 * Never interpolate user input directly into SQL strings.
 * Full database initialization and CRUD repositories are deferred to Stage 2.
 */

export const DATABASE_NAME = 'madhava_local.db';
export const DATABASE_SCHEMA_VERSION = 1;

export const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS habits (
    id TEXT PRIMARY KEY NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    category TEXT NOT NULL,
    duration_months INTEGER NOT NULL CHECK (duration_months BETWEEN 1 AND 24),
    frequency TEXT NOT NULL,
    reminder_time TEXT,
    created_at TEXT NOT NULL,
    is_archived INTEGER NOT NULL DEFAULT 0
  );`,
  `CREATE TABLE IF NOT EXISTS habit_completions (
    id TEXT PRIMARY KEY NOT NULL,
    habit_id TEXT NOT NULL,
    completed_date TEXT NOT NULL,
    completed_at TEXT NOT NULL,
    UNIQUE (habit_id, completed_date),
    FOREIGN KEY (habit_id) REFERENCES habits (id) ON DELETE CASCADE
  );`,
  `CREATE TABLE IF NOT EXISTS meditation_sessions (
    id TEXT PRIMARY KEY NOT NULL,
    duration_seconds INTEGER NOT NULL CHECK (duration_seconds > 0),
    completed_at TEXT NOT NULL,
    audio_title TEXT,
    note TEXT
  );`,
] as const;

export const PARAMETERIZED_QUERY_EXAMPLES = {
  getActiveHabits: 'SELECT * FROM habits WHERE is_archived = ? ORDER BY created_at DESC;',
  getHabitById: 'SELECT * FROM habits WHERE id = ? LIMIT 1;',
  insertHabitCompletion:
    'INSERT OR IGNORE INTO habit_completions (id, habit_id, completed_date, completed_at) VALUES (?, ?, ?, ?);',
  getMonthMeditationTotal:
    'SELECT COALESCE(SUM(duration_seconds), 0) AS total FROM meditation_sessions WHERE completed_at LIKE ?;',
} as const;
