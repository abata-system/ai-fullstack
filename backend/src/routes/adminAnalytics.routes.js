import { Router } from 'express';
import { requireAdmin } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import {
    analyticsExportQuerySchema,
    analyticsQuerySchema,
} from '../validators/analytics.validator.js';
import { exportAnalyticsCsv, getAnalytics } from '../controllers/adminAnalytics.controller.js';

const router = Router();
router.use(requireAdmin);

router.get('/', validate(analyticsQuerySchema, 'query'), getAnalytics);
router.get('/export', validate(analyticsExportQuerySchema, 'query'), exportAnalyticsCsv);

export default router;
