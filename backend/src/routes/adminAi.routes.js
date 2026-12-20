import { Router } from 'express';
import { z } from 'zod';
import { requireAdmin } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { analyzeSentiment, getAiHistory } from '../lib/aiClient.js';

const router = Router();
router.use(requireAdmin);

const sentimentSchema = z.object({
    text: z.string().trim().min(1, 'Teks ulasan wajib diisi.').max(500, 'Teks maksimal 500 karakter.'),
});

router.get('/history', async (req, res) => {
    const forwardToOwner =
        req.query.forwardToOwner === 'true'
            ? true
            : req.query.forwardToOwner === 'false'
            ? false
            : undefined;
    const limit = Number(req.query.limit) || 50;
    const offset = Number(req.query.offset) || 0;
    const result = await getAiHistory({ forwardToOwner, limit, offset });
    res.json({ data: result });
});

router.post('/sentiment', validate(sentimentSchema), async (req, res) => {
    const result = await analyzeSentiment(req.validated.text);
    res.json({ data: result });
});

export default router;
