import { Router } from 'express';
import { validate } from '../middlewares/validate.js';
import { chatSchema } from '../validators/menu.validator.js';
import { chat, getRiwayat } from '../controllers/chat.controller.js';

const router = Router();

router.post('/', validate(chatSchema), chat);
router.get('/:conversationId', getRiwayat);

export default router;