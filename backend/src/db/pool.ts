import { Pool } from 'pg';

import { env } from '../config/env';

function buildConnectionString(): string {
  try {
    const parsed = new URL(env.DATABASE_URL);
    // Remove sslmode from URI so explicit `ssl` config (including PG_SSL_CA) is honored cleanly
    parsed.searchParams.delete('sslmode');
    return parsed.toString();
  } catch {
    return env.DATABASE_URL;
  }
}

function buildSslConfig() {
  if (!env.PG_SSL) return undefined;
  if (env.PG_SSL_CA && env.PG_SSL_CA.trim().length > 0) {
    // Support literal "\n" escapes when CA PEM is stored in a single-line env var
    const ca = env.PG_SSL_CA.replace(/\\n/g, '\n');
    return { ca, rejectUnauthorized: true };
  }
  return { rejectUnauthorized: true };
}

export const dbPool = new Pool({
  connectionString: buildConnectionString(),
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
  ssl: buildSslConfig(),
});

export async function checkDatabaseConnection(): Promise<void> {
  const client = await dbPool.connect();
  try {
    await client.query('SELECT 1');
  } finally {
    client.release();
  }
}
