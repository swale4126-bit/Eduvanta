import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'path';
import { env } from './config/env.js';
import { apiRouter } from './routes/index.js';
import { errorHandler } from './middleware/errorHandler.js';

export const createApp = (): Application => {
  const app = express();

  // Security HTTP headers
  app.use(
    helmet({
      crossOriginResourcePolicy: false,
      contentSecurityPolicy: false,
    })
  );

  // CORS configuration
  app.use(
    cors({
      origin: '*', // Allow mobile app requests
      credentials: true,
    })
  );

  // Request logger
  if (env.NODE_ENV !== 'test') {
    app.use(morgan(env.NODE_ENV === 'development' ? 'dev' : 'combined'));
  }

  // Body parser
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Static Assets (Embedded PDF.js, etc.)
  app.use('/api/v1/static', express.static(path.resolve(process.cwd(), 'public')));
  app.use('/api/v1/static', express.static(path.resolve(process.cwd(), 'backend/public')));

  // Root welcome route
  app.get('/', (req, res) => {
    res.json({
      name: 'Eduvanta API',
      version: '1.0.0',
      status: 'active',
      documentation: '/api/v1/health',
    });
  });

  // API v1 router
  app.use('/api/v1', apiRouter);

  // Global Error Handler
  app.use(errorHandler);

  return app;
};
