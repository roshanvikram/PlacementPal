import './config/zod.js'; // must run before any schema parses
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import mongoose from 'mongoose';
import { env } from './config/env.js';
import apiRoutes from './routes/index.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();

app.set('trust proxy', 1); // correct client IP behind Render/Vercel proxies (rate limiting)
app.use(helmet());
app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());
if (env.NODE_ENV === 'development') app.use(morgan('dev'));

app.get('/health', (req, res) => {
  res.json({
    success: true,
    data: {
      status: 'ok',
      uptime: Math.round(process.uptime()),
      db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    },
  });
});

// On Vercel the /api/:path* rewrite (vercel.json) adds the matched segment as a `path` query
// parameter. The API never uses one and strict query validation would reject it.
if (process.env.VERCEL) {
  app.use((req, res, next) => {
    if (req.query && Object.hasOwn(req.query, 'path')) delete req.query.path;
    next();
  });
}

app.use('/api/v1', apiRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
