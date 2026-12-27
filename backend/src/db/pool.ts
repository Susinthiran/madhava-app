import { Pool } from 'pg';

import { env } from '../config/env';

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
  connectionString: env.DATABASE_URL,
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
