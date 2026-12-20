import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'node:path';
import { notFound, errorHandler } from './middlewares/errorHandler.js';
import menuRoutes from './routes/menu.routes.js';
import orderRoutes from './routes/order.routes.js';
import authRoutes from './routes/auth.routes.js';
import adminMenuRoutes from './routes/adminMenu.routes.js';
import adminOrderRoutes from './routes/adminOrder.routes.js';
import adminAnalyticsRoutes from './routes/adminAnalytics.routes.js';
import adminAiRoutes from './routes/adminAi.routes.js';
import chatRoutes from './routes/chat.routes.js';
import cronRoutes from './routes/cron.routes.js';
import { getAiHealth } from './lib/aiClient.js';

const app = express();

const corsOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((s) => s.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use(cors({
  origin: corsOrigins.length > 0 ? corsOrigins : 'http://localhost:5173',
}));
app.use(express.json({ limit: '1mb' }));
app.use('/uploads', express.static(path.resolve(process.cwd(), 'uploads')));

const mountRoutes = (prefix) => {
  app.get(`${prefix}/health`, async (req, res) => {
    const ai = req.query.checkAi === 'true' ? await getAiHealth() : undefined;
    res.json({ status: 'ok', apiVersion: 'v1', ...(ai ? { ai } : {}) });
  });

  app.use(`${prefix}/menu`, menuRoutes);
  app.use(`${prefix}/orders`, orderRoutes);
  app.use(`${prefix}/chat`, chatRoutes);
  app.use(`${prefix}/admin`, authRoutes);
  app.use(`${prefix}/admin/menu`, adminMenuRoutes);
  app.use(`${prefix}/admin/orders`, adminOrderRoutes);
  app.use(`${prefix}/admin/analytics`, adminAnalyticsRoutes);
  app.use(`${prefix}/admin/ai`, adminAiRoutes);
  app.use(`${prefix}/cron`, cronRoutes);
};

// Prefix standar sesuai konvensi REST API
mountRoutes('/api/v1');
// Alias mundur agar klien lama yang masih memakai /api tetap berjalan
mountRoutes('/api');

app.use(notFound);
app.use(errorHandler);

export default app;