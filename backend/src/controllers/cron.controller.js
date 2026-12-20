import { AppError } from '../middlewares/errorHandler.js';
import { expireOverdueOrders } from '../utils/orderExpiry.js';

export const expireOrders = async (req, res) => {
    const secret = process.env.CRON_SECRET;
    if (!secret || req.headers.authorization !== `Bearer ${secret}`) {
        throw new AppError(401, 'Tidak diizinkan.');
    }

    const expired = await expireOverdueOrders();
    res.json({ data: { expired } });
};