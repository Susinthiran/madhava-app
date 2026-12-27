import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';

import { env } from './config/env';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { authRouter } from './routes/auth.routes';
import { habitsRouter } from './routes/habits.routes';
import { meditationRouter } from './routes/meditation.routes';
import { progressRouter } from './routes/progress.routes';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);
  app.use(helmet());
  app.use(
    cors({
      origin(origin, callback) {
        // Native mobile apps omit Origin header; allow allowlisted web origins only
        if (!origin || env.allowedOrigins.includes(origin)) {
          callback(null, true);
        } else {
          callback(new Error('Origin not allowed by CORS'));
        }
      },
      credentials: false,
      methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    }),
  );

  app.use(express.json({ limit: '64kb' }));

  const generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
  });

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many authentication attempts. Please try again later.' },
  });

  app.use('/api', generalLimiter);

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', service: 'madhava-api' });
  });

  app.use('/api/v1/auth', authLimiter, authRouter);
  app.use('/api/v1/habits', habitsRouter);
  app.use('/api/v1/meditation', meditationRouter);
  app.use('/api/v1/progress', progressRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
