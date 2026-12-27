import { createApp } from './app';
import { env } from './config/env';
import { checkDatabaseConnection } from './db/pool';
import { logger } from './utils/logger';

async function bootstrap() {
  try {
    await checkDatabaseConnection();
    logger.info('Connected to PostgreSQL database successfully.');
  } catch (err) {
    logger.error('Could not connect to PostgreSQL at startup', err);
    process.exit(1);
  }

  const app = createApp();
  app.listen(env.PORT, '0.0.0.0', () => {
    logger.info(`Server running on port ${env.PORT} (${env.NODE_ENV})`);
  });
}

bootstrap();
