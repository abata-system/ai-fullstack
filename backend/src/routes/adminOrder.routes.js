import { Router } from 'express';
import { requireAdmin } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import {
    updateStatusSchema,
    deleteOrdersSchema,
    offlineOrderSchema,
} from '../validators/admin.validator.js';
import {
    listOrders,
    getOrderDetail,
    confirmPayment,
    updateStatus,
    deleteOrders,
    createOfflineOrder,
} from '../controllers/adminOrder.controller.js';

const router = Router();
router.use(requireAdmin);

router.get('/', listOrders);
router.post('/', validate(offlineOrderSchema), createOfflineOrder);
router.delete('/', validate(deleteOrdersSchema), deleteOrders);
router.get('/:id', getOrderDetail);
router.patch('/:id/payment', confirmPayment);
router.patch('/:id/status', validate(updateStatusSchema), updateStatus);

export default router;