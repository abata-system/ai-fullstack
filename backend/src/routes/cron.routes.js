import { Router } from 'express';
import { expireOrders } from '../controllers/cron.controller.js';

const router = Router();
router.get('/expire-orders', expireOrders);

export default router;