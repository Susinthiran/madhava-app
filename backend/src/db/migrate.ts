import fs from 'node:fs';
import path from 'node:path';

import { logger } from '../utils/logger';
import { dbPool } from './pool';

async function runMigration() {
  const schemaPath = path.resolve(__dirname, '..', '..', 'sql', 'schema.sql');
  const rawSql = fs.readFileSync(schemaPath, 'utf8');

  const client = await dbPool.connect();
  try {
    await client.query('BEGIN');
    await client.query(rawSql);
    await client.query('COMMIT');
    logger.info('Applied PostgreSQL schema successfully.');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
    await dbPool.end();
  }
}

runMigration().catch((err) => {
  logger.error('Database migration failed', err);
  process.exit(1);
});
