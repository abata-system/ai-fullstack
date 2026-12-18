import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { notFound, errorHandler } from './middlewares/errorHandler.js';
import menuRoutes from './routes/menu.routes.js';
import orderRoutes from './routes/order.routes.js';
import authRoutes from './routes/auth.routes.js';
import adminMenuRoutes from './routes/adminMenu.routes.js';
import adminOrderRoutes from './routes/adminOrder.routes.js'; // dinyalakan lagi di 10D
import adminAnalyticsRoutes from './routes/adminAnalytics.routes.js';
import chatRoutes from './routes/chat.routes.js';

const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN }));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/menu', menuRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/admin', authRoutes);
app.use('/api/admin/menu', adminMenuRoutes);
app.use('/api/admin/orders', adminOrderRoutes);
app.use('/api/admin/analytics', adminAnalyticsRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;