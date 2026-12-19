import { Router } from 'express';
import { requireAdmin } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { createMenuSchema, updateMenuSchema } from '../validators/menu.validator.js';
import { listMenus, createMenu, updateMenu, deleteMenu } from '../controllers/adminMenu.controller.js';

const router = Router();
router.use(requireAdmin);

router.get('/', listMenus);
router.post('/', validate(createMenuSchema), createMenu);
router.put('/:id', validate(updateMenuSchema), updateMenu);
router.delete('/:id', deleteMenu);

export default router;