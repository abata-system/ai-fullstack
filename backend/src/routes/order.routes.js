import { Router } from 'express';
import { validate } from '../middlewares/validate.js';
import { createOrderSchema } from '../validators/order.validator.js';
import { createOrder, trackOrder, uploadProof } from '../controllers/order.controller.js';
import { uploadProofFile } from '../middlewares/upload.js';

const router = Router();
router.post('/:code/proof', uploadProofFile, uploadProof);
router.post('/', validate(createOrderSchema), createOrder);
router.get('/track/:code', trackOrder);

export default router;